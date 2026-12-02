import { ArrowUpRight, Mail, MessageCircle, Send, UnlockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { curatorContacts } from '@/lib/curatorUpgrade';
import type { Module } from '@/lib/types';

export function CuratorUpgrade({ module }: { module: Module }) {
  return (
    <div onClick={event => event.stopPropagation()}>
      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm" className="bg-gold text-primary-foreground hover:bg-gold/90">
            <UnlockKeyhole /> Upgrade prin curator
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-lg bg-card text-fg">
          <DialogHeader className="text-left">
            <p className="mb-2 text-xs font-semibold text-gold">AA START · Modulul 8</p>
            <DialogTitle className="pr-6 font-aboreto text-xl leading-snug tracking-normal">{module.title}</DialogTitle>
            <DialogDescription className="pt-3 text-sm leading-relaxed text-fg-2">{module.description}</DialogDescription>
          </DialogHeader>
          <p className="border-l-2 border-gold pl-4 text-sm leading-relaxed text-fg">{module.deliverable}</p>
          <p className="text-sm leading-relaxed text-fg-2">Discută cu curatorul despre upgrade și accesul la acest modul.</p>
          <div className="grid gap-2">
            <Button asChild variant="secondary" className="h-11 justify-start border border-border-hi">
              <a href={curatorContacts.telegram} target="_blank" rel="noopener noreferrer"><Send /> Scrie pe Telegram <ArrowUpRight className="ml-auto" /></a>
            </Button>
            <Button asChild variant="secondary" className="h-11 justify-start">
              <a href={curatorContacts.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle /> Scrie pe WhatsApp <ArrowUpRight className="ml-auto" /></a>
            </Button>
            <Button asChild variant="secondary" className="h-11 justify-start">
              <a href={curatorContacts.email}><Mail /> Trimite email <ArrowUpRight className="ml-auto" /></a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}