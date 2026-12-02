import UIKit
import AVFoundation

/// The web login loads underneath a local movie, once per scene creation.
/// Authentication returns and foreground changes keep the existing web session.
final class LaunchViewController: UIViewController {
    private let web = WebViewController()
    private let movie = MovieView()
    private let poster = UIImageView(image: UIImage(named: "LaunchPoster"))
    private var player: AVPlayer?
    private var statusObservation: NSKeyValueObservation?
    private var displayObservation: NSKeyValueObservation?
    private var observers: [NSObjectProtocol] = []
    private var started = false
    private var finished = false

    override var prefersStatusBarHidden: Bool { !finished }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white
        addChild(web)
        web.view.frame = view.bounds
        web.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(web.view)
        web.didMove(toParent: self)
        movie.frame = view.bounds
        movie.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        movie.backgroundColor = UIColor(red: 1, green: 0.8, blue: 0.18, alpha: 1)
        movie.playerLayer.videoGravity = .resizeAspectFill
        movie.accessibilityLabel = "BUSAN DROP 시작 영상"
        view.addSubview(movie)
        poster.frame = movie.bounds
        poster.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        poster.contentMode = .scaleAspectFill
        poster.clipsToBounds = true
        movie.addSubview(poster)
        let skip = UIButton(type: .custom)
        skip.frame = movie.bounds
        skip.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        skip.accessibilityLabel = "시작 영상 건너뛰기"
        skip.accessibilityHint = "로그인 화면으로 이동합니다."
        skip.addTarget(self, action: #selector(finishIntro), for: .touchUpInside)
        movie.addSubview(skip)
        guard let url = Bundle.main.url(forResource: "LaunchIntro", withExtension: "mp4") else {
            finishIntro()
            return
        }
        let item = AVPlayerItem(url: url)
        let player = AVPlayer(playerItem: item)
        player.isMuted = true
        self.player = player
        movie.playerLayer.player = player
        statusObservation = item.observe(\.status, options: [.new, .initial]) { [weak self] item, _ in
            if item.status == .failed { DispatchQueue.main.async { self?.finishIntro() } }
        }
        displayObservation = movie.playerLayer.observe(\.isReadyForDisplay, options: [.new]) { [weak self] layer, _ in
            if layer.isReadyForDisplay { DispatchQueue.main.async { self?.poster.isHidden = true } }
        }
        let center = NotificationCenter.default
        for name in [AVPlayerItem.didPlayToEndTimeNotification, AVPlayerItem.failedToPlayToEndTimeNotification] {
            observers.append(center.addObserver(forName: name, object: item, queue: .main) { [weak self] _ in self?.finishIntro() })
        }
        observers.append(center.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in self?.player?.pause() })
        observers.append(center.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            guard let self, self.started, !self.finished else { return }
            self.player?.play()
        })
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard !started, !finished else { return }
        started = true
        player?.play()
    }

    @objc private func finishIntro() {
        guard !finished else { return }
        finished = true
        player?.pause()
        movie.playerLayer.player = nil
        player = nil
        statusObservation = nil
        displayObservation = nil
        observers.forEach { NotificationCenter.default.removeObserver($0) }
        observers.removeAll()
        web.finishLaunch()
        movie.removeFromSuperview()
        setNeedsStatusBarAppearanceUpdate()
    }

    deinit { observers.forEach { NotificationCenter.default.removeObserver($0) } }
}

private final class MovieView: UIView {
    override class var layerClass: AnyClass { AVPlayerLayer.self }
    var playerLayer: AVPlayerLayer { layer as! AVPlayerLayer }
}
