import { useHostMode } from '../../lib/hostMode'
import { BlitzHeader } from './BlitzHeader'
import { TeacherBottomNav } from './TeacherBottomNav'
import { TeacherFooter } from './TeacherFooter'
import { TeacherHeader, type TeacherNavItem } from './TeacherHeader'

type HostChromeProps = { active?: TeacherNavItem }

export function HostHeader({ active }: HostChromeProps) {
  const { isBlitz } = useHostMode()
  return isBlitz ? <BlitzHeader /> : <TeacherHeader active={active} />
}

export function HostBottomNav({ active }: HostChromeProps) {
  const { isBlitz } = useHostMode()
  return isBlitz ? null : <TeacherBottomNav active={active} />
}

export function HostFooter() {
  return <TeacherFooter />
}
