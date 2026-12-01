"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function toggleHideWish(rsvpId: string, hidden: boolean) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error("Unauthorized")

  const rsvp = await prisma.rSVP.findUnique({
    where: { id: rsvpId },
    select: { card: { select: { userId: true, slug: true } } },
  })
  if (!rsvp || rsvp.card.userId !== session.user.id) throw new Error("Not found")

  await prisma.rSVP.update({ where: { id: rsvpId }, data: { hidden } })

  revalidatePath(`/dashboard/${rsvp.card.slug}/report`)
}

export async function deleteWish(rsvpId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error("Unauthorized")

  const rsvp = await prisma.rSVP.findUnique({
    where: { id: rsvpId },
    select: { card: { select: { userId: true, slug: true } } },
  })
  if (!rsvp || rsvp.card.userId !== session.user.id) throw new Error("Not found")

  await prisma.rSVP.delete({ where: { id: rsvpId } })

  revalidatePath(`/dashboard/${rsvp.card.slug}/report`)
}
