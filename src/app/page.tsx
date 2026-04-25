import { Nav } from "@/components/landing/nav"
import { Hero } from "@/components/landing/hero"
import { AgentApp } from "@/components/landing/agent-app"
import { Problem } from "@/components/landing/problem"
import { Solution } from "@/components/landing/solution"
import { HowItWorks } from "@/components/landing/how-it-works"
import { UseCases } from "@/components/landing/use-cases"
import { Developer } from "@/components/landing/developer"
import { CTA } from "@/components/landing/cta"
import { Footer } from "@/components/landing/footer"

export default function Page() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Nav />
      <Hero />
      <AgentApp />
      <Problem />
      <Solution />
      <HowItWorks />
      <UseCases />
      <Developer />
      <CTA />
      <Footer />
    </main>
  )
}
