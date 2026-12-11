import UIKit
import Capacitor

// Main game screen: keeps the screen clean (no status bar, home bar tucked away).
class ViewController: CAPBridgeViewController {
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }
}
