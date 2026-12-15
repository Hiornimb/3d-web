import SceneCanvas from '../SceneCanvas'
import MissionScene from '../scenes/MissionScene'

export default function MissionCanvas() {
  return (
    <SceneCanvas className="absolute inset-0" camera={{ fov: 38, near: 0.1, far: 400, position: [6.5, 2.6, 7.5] }}>
      <MissionScene />
    </SceneCanvas>
  )
}
