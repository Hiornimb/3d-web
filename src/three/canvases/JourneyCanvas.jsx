import SceneCanvas from '../SceneCanvas'
import JourneyScene from '../scenes/JourneyScene'

export default function JourneyCanvas({ state }) {
  return (
    <SceneCanvas className="absolute inset-0" camera={{ fov: 50, near: 0.1, far: 1500, position: [0, 1, 22] }}>
      <JourneyScene state={state} />
    </SceneCanvas>
  )
}
