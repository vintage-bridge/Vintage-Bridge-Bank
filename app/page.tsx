import { Hero } from '@/components/home/hero'
import { Accounts } from '@/components/home/accounts'
import { Story } from '@/components/home/story'
import { OpenSteps, Voices } from '@/components/home/open-steps'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Accounts />
      <Story />
      <OpenSteps />
      <Voices />
    </>
  )
}
