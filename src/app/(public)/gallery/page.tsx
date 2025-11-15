'use client';

import { useState } from 'react';
import { ImageWithUrl } from '@/components/ui/image-with-url';
import { Lightbox3D } from '@/components/animations';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AnimatedSection, AnimatedButton, StaggerContainer, StaggerItem, SkeletonCard } from '@/components/animations';
import { motion, AnimatePresence } from 'framer-motion';
import { useGalleryItems, useAlbums } from '@/hooks/use-gallery';

export default function GalleryPage() {
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all');
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState<{ open: boolean; index: number; sourceElement: HTMLElement | null }>({
    open: false,
    index: 0,
    sourceElement: null,
  });

  const { data: items = [], isLoading: itemsLoading } = useGalleryItems();
  const { data: albums = [], isLoading: albumsLoading } = useAlbums();
  
  const loading = itemsLoading || albumsLoading;
  
  const categories = Array.from(new Set(items.map(item => item.category)));

  const filteredItems = items.filter(item => {
    if (selectedAlbum !== 'all' && item.albumId !== selectedAlbum) return false;
    if (filter !== 'all' && item.category !== filter) return false;
    return true;
  });

  return (
    <AnimatedSection variant="fade" className="container py-16">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold mb-4">Our Gallery</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Explore our collection of memorable moments and events
        </p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex flex-col md:flex-row justify-center gap-4 mb-8"
      >
        <Select value={selectedAlbum} onValueChange={setSelectedAlbum}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select Album" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Albums</SelectItem>
            {albums.map((album) => (
              <SelectItem key={album.id} value={album.id}>
                {album.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2 flex-wrap justify-center">
          <AnimatedButton
            variant={filter === 'all' ? 'primary' : 'outline'}
            onClick={() => setFilter('all')}
            size="sm"
          >
            All
          </AnimatedButton>
          {categories.map((category) => (
            <AnimatedButton
              key={category}
              variant={filter === category ? 'primary' : 'outline'}
              onClick={() => setFilter(category)}
              size="sm"
            >
              {category}
            </AnimatedButton>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="columns-1 md:columns-2 lg:columns-3 gap-4"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="break-inside-avoid mb-4">
                <SkeletonCard lines={2} className="h-64" />
              </div>
            ))}
          </motion.div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <p className="text-muted-foreground text-lg">No images found</p>
          </motion.div>
        ) : (
          <StaggerContainer
            key="gallery"
            className="columns-1 md:columns-2 lg:columns-3 gap-4"
          >
            {filteredItems.map((item) => (
              <StaggerItem key={item.id}>
                <motion.div
                  className="break-inside-avoid mb-4 cursor-pointer group"
                  onClick={(e) => {
                    const itemIndex = filteredItems.findIndex(i => i.id === item.id);
                    setLightbox({ 
                      open: true, 
                      index: itemIndex,
                      sourceElement: e.currentTarget as HTMLElement
                    });
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="relative rounded-lg overflow-hidden shadow-lg">
                    <ImageWithUrl
                      src={item.image}
                      alt={item.title}
                      width={600}
                      height={400}
                      className="w-full h-auto transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <p className="text-white text-lg font-medium">{item.title}</p>
                    </div>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </AnimatePresence>

      {lightbox.open && (
        <Lightbox3D
          images={filteredItems}
          currentImage={lightbox.index}
          onClose={() => setLightbox({ open: false, index: 0, sourceElement: null })}
          sourceElement={lightbox.sourceElement}
        />
      )}
    </AnimatedSection>
  );
}