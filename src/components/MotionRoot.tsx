import { type ReactNode } from 'react'
import { LazyMotion, MotionConfig } from 'motion/react'
import { SPRING, loadMotionFeatures } from './motionConfig'

/*
  Mounted once around the whole app. Every animated element below it uses
  `m.*` components, which draw on the features loaded here; `strict` makes
  a stray `motion.*` import fail loudly instead of quietly pulling the whole
  library into the main bundle. Reduced motion follows the OS setting.
*/
function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig transition={SPRING} reducedMotion="user">
        {children}
      </MotionConfig>
    </LazyMotion>
  )
}

export default MotionRoot
