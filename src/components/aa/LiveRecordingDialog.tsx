import { ExternalLink, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { resolveLiveRecording } from '@/lib/liveRecording';
import type { LiveEvent } from '@/lib/types';

export function LiveRecordingDialog({ event, onClose }: { event: LiveEvent | null; onClose: () => void }) {
  const recording = event?.recordingUrl ? resolveLiveRecording(event.recordingUrl) : null;
  return (
    <Dialog open={event !== null} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-lg bg-card text-fg">
        <DialogHeader className="text-left">
          <p className="text-xs font-semibold text-gold">Înregistrare live</p>
          <DialogTitle className="pr-6 text-lg leading-snug tracking-normal break-words">{event?.title}</DialogTitle>
          <DialogDescription className="text-fg-3">
            {event && [new Date(`${event.date}T12:00:00`).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }), event.time, event.duration].filter(Boolean).join(' · ')}
          </DialogDescription>
        </DialogHeader>
        {recording?.embedUrl ? (
          <div className="aspect-video w-full overflow-hidden rounded-md bg-background">
            <iframe
              key={recording.embedUrl}
              src={recording.embedUrl}
              title={event?.title ?? 'Înregistrare live'}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <PlayCircle className="size-10 text-gold" />
            {event?.description && <p className="max-w-xl whitespace-pre-line text-sm leading-relaxed text-fg-2">{event.description}</p>}
          </div>
        )}
        {recording ? (
          <div className="flex justify-end">
            <Button asChild variant="outline" className="max-w-full whitespace-normal text-center text-fg">
              <a href={recording.url} target="_blank" rel="noopener noreferrer"><ExternalLink /> Deschide înregistrarea</a>
            </Button>
          </div>
        ) : <p className="text-sm text-fg-2">Linkul înregistrării nu este valid.</p>}
      </DialogContent>
    </Dialog>
  );
}