import SceneCanvas from '../SceneCanvas'
import Planet from '../Planet'
import { Asteroids, Nebula, Starfield } from '../SpaceEnvironment'
import { planetById } from '../../data/planets'

export default function NotFoundCanvas() {
  return (
    <SceneCanvas eager className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 12] }}>
      <ambientLight intensity={0.1} />
      <directionalLight position={[20, 8, 10]} intensity={2} />
      <Starfield count={3000} parallax={0.06} />
      <Nebula count={80} spread={[30, 12, 10]} position={[0, 4, -50]} />
      <Planet visual={planetById.neptune.visual} radius={2.2} sun={[20, 8, 10]} position={[5.5, -2.6, -2]} />
      <Asteroids count={24} area={[26, 14, 10]} />
    </SceneCanvas>
  )
}
