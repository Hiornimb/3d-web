import SceneCanvas from '../SceneCanvas'
import ExplorerScene from '../scenes/ExplorerScene'

export default function ExplorerCanvas({ index, spins, className }) {
  return (
    <SceneCanvas className={className} camera={{ fov: 42, near: 0.1, far: 800, position: [0, 2, 9] }}>
      <ExplorerScene index={index} spins={spins} />
    </SceneCanvas>
  )
}
