import SceneCanvas from '../SceneCanvas'
import HeroScene from '../scenes/HeroScene'
import { completeLoadTask } from '../../lib/store'

const done = () => completeLoadTask('scene')

export default function HeroCanvas() {
  return (
    <SceneCanvas eager className="absolute inset-0" camera={{ fov: 40, near: 0.1, far: 600, position: [0, 0, 11] }} onError={done}>
      <HeroScene onFirstFrame={done} />
    </SceneCanvas>
  )
}
