'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { EventCardImage } from '@/components/events/event-card-image';
import { Calendar, MapPin, Users, CalendarX2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AnimatedCard, AnimatedSection, AnimatedButton, StaggerContainer, StaggerItem, SkeletonCard } from '@/components/animations';
import { motion, AnimatePresence } from 'framer-motion';
import { useEvents, type EventFilter } from '@/hooks/use-events';

export default function EventsPage() {
  const [filter, setFilter] = useState<EventFilter>('upcoming');
  const { data: events = [], isLoading: loading, error } = useEvents(filter);

  return (
    <AnimatedSection variant="fade" className="container-wrapper">
      <div className="container py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4"
        >
          <h1 className="text-4xl font-bold">Events</h1>
          <Select value={filter} onValueChange={(value) => setFilter(value as EventFilter)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter events" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="upcoming">Upcoming Events</SelectItem>
              <SelectItem value="past">Past Events</SelectItem>
              <SelectItem value="all">All Events</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <CalendarX2 className="h-16 w-16 text-destructive mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Error Loading Events</h2>
              <p className="text-muted-foreground max-w-sm">
                {error instanceof Error ? error.message : 'Failed to load events. Please try again later.'}
              </p>
            </motion.div>
          ) : loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} lines={4} />
              ))}
            </motion.div>
          ) : events.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <CalendarX2 className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No Events Found</h2>
              <p className="text-muted-foreground max-w-sm">
                {filter === 'upcoming' 
                  ? "There are no upcoming events scheduled at the moment." 
                  : filter === 'past' 
                    ? "No past events are available."
                    : "No events are available at this time."}
              </p>
            </motion.div>
          ) : (
            <StaggerContainer
              key="events"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {events.map((event, index) => (
                <StaggerItem key={event.id}>
                  <AnimatedCard
                    variant="auto"
                    hoverEffect={true}
                    delay={index * 0.05}
                    className="overflow-hidden h-full flex flex-col"
                  >
                    <Card className="overflow-hidden h-full flex flex-col border-0 shadow-lg">
                      <div className="relative h-48 overflow-hidden">
                        <EventCardImage
                          src={event.image}
                          alt={event.title}
                          fill
                          className="object-cover transition-transform duration-300 hover:scale-110"
                        />
                      </div>
                      <CardHeader>
                        <CardTitle className="line-clamp-1">{event.title}</CardTitle>
                        <div className="flex items-center text-sm text-muted-foreground gap-2">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(event.date), 'PPP')}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground gap-2">
                          <MapPin className="h-4 w-4" />
                          {event.location}
                        </div>
                        {event.capacity && (
                          <div className="flex items-center text-sm text-muted-foreground gap-2">
                            <Users className="h-4 w-4" />
                            {event._count.attendees}/{event.capacity} attendees
                          </div>
                        )}
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {event.description}
                        </p>
                        {event.membershipRequired && (
                          <Badge variant="secondary" className="mt-2">
                            {event.membershipRequired} Members Only
                          </Badge>
                        )}
                      </CardContent>
                      <CardFooter>
                        <AnimatedButton asChild className="w-full" variant="primary">
                          <Link href={`/events/${event.id}`}>View Details</Link>
                        </AnimatedButton>
                      </CardFooter>
                    </Card>
                  </AnimatedCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </AnimatePresence>
      </div>
    </AnimatedSection>
  );
}