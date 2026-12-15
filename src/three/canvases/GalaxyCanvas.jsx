import SceneCanvas from '../SceneCanvas'
import GalaxyScene from '../scenes/GalaxyScene'

export default function GalaxyCanvas({ galaxy }) {
  return (
    <SceneCanvas eager className="absolute inset-0" camera={{ fov: 50, near: 0.1, far: 600, position: [0, 46, 70] }}>
      <GalaxyScene galaxy={galaxy} />
    </SceneCanvas>
  )
}
