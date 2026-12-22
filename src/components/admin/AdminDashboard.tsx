import React, { useMemo, useState } from 'react';
import {
  LogOut,
  Home,
  Bed,
  Image as ImageIcon,
  Star,
  Settings as SettingsIcon,
  Mail,
  CalendarDays,
  RefreshCw,
  Trash2,
  Plus,
  HardDrive,
  Database,
  Upload,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAdminStore, useSiteStore } from '@/store';
import { Button, Card, Input, Textarea } from '@/components/common';
import * as api from '@/services/api';
import { API_CONFIG } from '@/config';
import { formatPrice, formatRelativeTime, uploadImageToDriveQueue } from '@/utils';
import type { DayStatus, GalleryItem, Room, Settings, Testimonial } from '@/types';

type Tab = 'overview' | 'rooms' | 'gallery' | 'reviews' | 'availability' | 'inquiries' | 'settings';

export const AdminDashboard: React.FC = () => {
  const { logout } = useAdminStore();
  const {
    rooms,
    gallery,
    testimonials,
    settings,
    availability,
    contacts,
    syncStatus,
    upsertRoomLocal,
    removeRoomLocal,
    upsertGalleryLocal,
    removeGalleryLocal,
    upsertTestimonialLocal,
    removeTestimonialLocal,
    updateSettingsLocal,
    updateAvailabilityLocal,
    triggerSyncNow,
    clearLocalCache,
  } = useSiteStore();

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [busy, setBusy] = useState(false);

  // Room form state
  const [roomForm, setRoomForm] = useState({
    id: '',
    name: '',
    description: '',
    price: '1200',
    priceUnit: 'night' as 'night' | 'person' | 'room',
    badge: '',
    amenities: 'Mountain View, Free WiFi, Organic Breakfast',
    maxGuests: '2',
    bedType: 'King Bed',
    size: '280 sq ft',
    image: '',
    imageId: '',
    cacheImageKey: '',
  });

  // Gallery form state
  const [galleryForm, setGalleryForm] = useState({
    id: '',
    title: '',
    category: 'nature',
    image: '',
    imageId: '',
    cacheImageKey: '',
  });

  // Testimonial form state
  const [reviewForm, setReviewForm] = useState({
    name: '',
    location: '',
    rating: '5',
    text: '',
  });

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<Settings>(settings);

  // Availability editor month
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const calDays = useMemo(() => {
    const first = new Date(calYear, calMonth, 1);
    const total = new Date(calYear, calMonth + 1, 0).getDate();
    const offset = (first.getDay() + 6) % 7;
    const out: Array<{ day: number | null; iso: string; status: DayStatus }> = [];
    for (let i = 0; i < offset; i++) out.push({ day: null, iso: `e-${i}`, status: 'available' });
    for (let d = 1; d <= total; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      out.push({ day: d, iso, status: availability[iso] || 'available' });
    }
    return out;
  }, [calYear, calMonth, availability]);

  const handleSyncNow = async () => {
    setBusy(true);
    const res = await triggerSyncNow();
    setBusy(false);
    if (res.error) {
      toast.error(`Sync paused: ${res.error}`);
    } else if (res.synced > 0) {
      toast.success(`Synced ${res.synced} item(s) to Drive JSON & cleared cache.`);
    } else {
      toast.success('Queue is clean — everything is synced!');
    }
  };

  const handleClearCache = async () => {
    setBusy(true);
    await clearLocalCache();
    setBusy(false);
    toast.success('IndexedDB cache refreshed from backend.');
  };

  const handleRoomImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const res = await uploadImageToDriveQueue(file, 'room', roomForm.id || 'new-room');
    setBusy(false);
    if (res.success && res.url) {
      setRoomForm((prev) => ({
        ...prev,
        image: res.url || '',
        imageId: res.imageId || '',
        cacheImageKey: res.cacheImageKey || '',
      }));
      toast.success('Image cached in IndexedDB & queued for Drive JSON!');
    } else {
      toast.error(res.error || 'Image upload failed');
    }
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.name.trim()) return toast.error('Room name is required');
    const id = roomForm.id || `room_${Date.now()}`;
    const room: Room = {
      id,
      name: roomForm.name.trim(),
      description: roomForm.description.trim(),
      price: Number(roomForm.price) || 0,
      priceUnit: roomForm.priceUnit,
      image: roomForm.image,
      imageId: roomForm.imageId || undefined,
      badge: roomForm.badge.trim() || undefined,
      amenities: roomForm.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      maxGuests: Number(roomForm.maxGuests) || 2,
      bedType: roomForm.bedType,
      size: roomForm.size,
      order: rooms.length + 1,
      active: true,
    };
    await upsertRoomLocal(room);
    await api.saveRoom(room, roomForm.cacheImageKey || undefined);
    setRoomForm({
      id: '', name: '', description: '', price: '1200', priceUnit: 'night', badge: '',
      amenities: 'Mountain View, Free WiFi, Organic Breakfast', maxGuests: '2', bedType: 'King Bed',
      size: '280 sq ft', image: '', imageId: '', cacheImageKey: '',
    });
    toast.success('Room saved locally & queued for Drive JSON.');
  };

  const handleDeleteRoom = async (id: string) => {
    await removeRoomLocal(id);
    await api.deleteRoom(id);
    toast.success('Room removed & deletion queued.');
  };

  const handleGalleryImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const res = await uploadImageToDriveQueue(file, 'gallery', galleryForm.id || 'new-gallery');
    setBusy(false);
    if (res.success && res.url) {
      setGalleryForm((prev) => ({
        ...prev,
        image: res.url || '',
        imageId: res.imageId || '',
        cacheImageKey: res.cacheImageKey || '',
      }));
      toast.success('Photo cached in IndexedDB & queued for Drive JSON!');
    } else {
      toast.error(res.error || 'Photo upload failed');
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.title.trim() || !galleryForm.image) {
      return toast.error('Title and image are required');
    }
    const item: GalleryItem = {
      id: galleryForm.id || `gal_${Date.now()}`,
      title: galleryForm.title.trim(),
      category: galleryForm.category,
      image: galleryForm.image,
      imageId: galleryForm.imageId || undefined,
      order: gallery.length + 1,
      active: true,
    };
    await upsertGalleryLocal(item);
    await api.saveGalleryItem(item, galleryForm.cacheImageKey || undefined);
    setGalleryForm({ id: '', title: '', category: 'nature', image: '', imageId: '', cacheImageKey: '' });
    toast.success('Gallery photo queued to sync with Drive JSON.');
  };

  const handleDeleteGallery = async (id: string) => {
    await removeGalleryLocal(id);
    await api.deleteGalleryItem(id);
    toast.success('Photo removed & deletion queued.');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.text.trim()) {
      return toast.error('Guest name and note are required');
    }
    const item: Testimonial = {
      id: `rev_${Date.now()}`,
      name: reviewForm.name.trim(),
      location: reviewForm.location.trim(),
      rating: Number(reviewForm.rating) || 5,
      text: reviewForm.text.trim(),
      date: new Date().toISOString(),
      order: testimonials.length + 1,
      active: true,
    };
    await upsertTestimonialLocal(item);
    await api.saveTestimonial(item);
    setReviewForm({ name: '', location: '', rating: '5', text: '' });
    toast.success('Guest note queued to sync with Drive JSON.');
  };

  const handleDeleteReview = async (id: string) => {
    await removeTestimonialLocal(id);
    await api.deleteTestimonial(id);
    toast.success('Guest note deleted.');
  };

  const cycleDayStatus = async (iso: string) => {
    const order: DayStatus[] = ['available', 'limited', 'booked'];
    const current = availability[iso] || 'available';
    const next = order[(order.indexOf(current) + 1) % order.length];
    const updated = { ...availability, [iso]: next };
    await updateAvailabilityLocal(updated);
    await api.saveAvailability(updated);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettingsLocal(settingsDraft);
    await api.saveSettings(settingsDraft);
    toast.success('Settings saved & queued for Drive JSON.');
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ size?: number | string }> }> = [
    { id: 'overview', label: 'Overview', icon: Database },
    { id: 'rooms', label: `Rooms (${rooms.length})`, icon: Bed },
    { id: 'gallery', label: `Gallery (${gallery.length})`, icon: ImageIcon },
    { id: 'reviews', label: `Reviews (${testimonials.length})`, icon: Star },
    { id: 'availability', label: 'Calendar', icon: CalendarDays },
    { id: 'inquiries', label: `Inquiries (${contacts.length})`, icon: Mail },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-parchment-100 text-ink-900">
      {/* Top Bar */}
      <header className="bg-parchment-50 border-b border-parchment-300 sticky top-0 z-30">
        <div className="container mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="display-heading text-2xl sm:text-3xl text-ink-900">Sewakunj Admin</h1>
            <p className="text-xs text-ink-600">
              Drive folder: <strong>{API_CONFIG.DRIVE_FOLDER_NAME}</strong> • {API_CONFIG.DRIVE_OWNER_EMAIL}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant="secondary"
              isLoading={busy || syncStatus.syncing}
              onClick={handleSyncNow}
              leftIcon={<RefreshCw size={14} />}
            >
              Sync ({syncStatus.pendingCount})
            </Button>
            <Link
              to="/"
              className="p-2 rounded-full border border-parchment-300 hover:bg-parchment-200 text-ink-700"
              title="Back to site"
            >
              <Home size={17} />
            </Link>
            <Button size="sm" variant="outline" onClick={logout} leftIcon={<LogOut size={14} />}>
              Logout
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="container mx-auto px-4 flex gap-1.5 overflow-x-auto pb-2.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-terracotta-500 text-parchment-50'
                  : 'bg-parchment-200/70 text-ink-700 hover:bg-parchment-300/70'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <Card>
                <p className="text-xs font-semibold text-ink-500 uppercase">Queued Writes</p>
                <p className="font-display font-extrabold text-4xl text-terracotta-600 mt-1">
                  {syncStatus.pendingCount}
                </p>
                <p className="text-xs text-ink-600 mt-1">Auto-removed after Drive sync</p>
              </Card>
              <Card>
                <p className="text-xs font-semibold text-ink-500 uppercase">Temp Cached Images</p>
                <p className="font-display font-extrabold text-4xl text-sage-600 mt-1">
                  {syncStatus.cachedImagesCount}
                </p>
                <p className="text-xs text-ink-600 mt-1">Cleared post-transfer</p>
              </Card>
              <Card>
                <p className="text-xs font-semibold text-ink-500 uppercase">Storage Mode</p>
                <p className="font-display font-extrabold text-2xl text-ink-900 mt-2 uppercase">
                  {syncStatus.backendMode === 'drive-json' ? 'Drive JSON v4' : 'Sheets + Queue'}
                </p>
                <p className="text-xs text-ink-600 mt-1">
                  {syncStatus.lastSyncedAt
                    ? `Last synced ${formatRelativeTime(syncStatus.lastSyncedAt)}`
                    : 'Waiting for first sync'}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-semibold text-ink-500 uppercase">Content Totals</p>
                <p className="text-sm text-ink-800 mt-2 font-semibold">
                  {rooms.length} Rooms • {gallery.length} Photos • {testimonials.length} Notes
                </p>
                <p className="text-xs text-ink-600 mt-1">{contacts.length} Inquiries stored</p>
              </Card>
            </div>

            <Card className="bg-sage-50 border-sage-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="font-bold text-lg text-ink-900 flex items-center gap-2">
                    <HardDrive size={19} className="text-sage-700" />
                    IndexedDB Cache → Google Drive JSON Pipeline
                  </h2>
                  <p className="text-sm text-ink-700 max-w-2xl">
                    Every photo and edit writes to IndexedDB first for zero-latency UI, queues in FIFO
                    order, pushes to your Google Drive folder (<code>{API_CONFIG.DRIVE_FOLDER_NAME}</code>)
                    as JSON under <strong>{API_CONFIG.DRIVE_OWNER_EMAIL}</strong>, and is automatically
                    removed from IndexedDB once transfer succeeds.
                  </p>
                  {syncStatus.lastError && (
                    <p className="text-xs font-semibold text-red-700">Last error: {syncStatus.lastError}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5 flex-shrink-0">
                  <Button size="sm" onClick={handleSyncNow} isLoading={syncStatus.syncing}>
                    Flush Queue Now
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleClearCache}>
                    Refresh Cache
                  </Button>
                </div>
              </div>
            </Card>
          </>
        )}

        {/* ROOMS */}
        {activeTab === 'rooms' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5">
              <h2 className="display-heading text-2xl mb-4 flex items-center gap-2">
                <Plus size={18} /> Add / Update Room
              </h2>
              <form onSubmit={handleSaveRoom} className="space-y-3.5">
                <Input label="Room Name" value={roomForm.name} onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })} required />
                <Textarea label="Description" rows={3} value={roomForm.description} onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Price (INR)" type="number" value={roomForm.price} onChange={(e) => setRoomForm({ ...roomForm, price: e.target.value })} />
                  <Input label="Badge (optional)" placeholder="Popular" value={roomForm.badge} onChange={(e) => setRoomForm({ ...roomForm, badge: e.target.value })} />
                </div>
                <Input label="Amenities (comma-separated)" value={roomForm.amenities} onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })} />
                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1.5">Room Photo (Saved to Drive JSON via Queue)</label>
                  <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-parchment-300 rounded-xl cursor-pointer hover:border-terracotta-400 text-xs font-semibold text-ink-700 bg-white/70">
                    <Upload size={15} /> Choose Photo
                    <input type="file" accept="image/*" onChange={handleRoomImageSelect} className="hidden" />
                  </label>
                  {roomForm.image && (
                    <img src={roomForm.image} alt="Preview" className="mt-2 h-28 w-full object-cover rounded-xl" />
                  )}
                </div>
                <Button type="submit" className="w-full" leftIcon={<CheckCircle2 size={16} />}>
                  Save Room &amp; Queue Sync
                </Button>
              </form>
            </Card>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
              {rooms.map((room) => (
                <Card key={room.id} padding="none" className="overflow-hidden flex flex-col">
                  {room.image && <img src={room.image} alt={room.name} className="h-36 w-full object-cover" />}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-ink-900">{room.name}</h3>
                      <span className="font-bold text-terracotta-600 text-sm">{formatPrice(room.price)}</span>
                    </div>
                    <p className="text-xs text-ink-600 mt-1 line-clamp-2">{room.description}</p>
                    <button
                      onClick={() => handleDeleteRoom(room.id)}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline self-start"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-4">
              <h2 className="display-heading text-2xl mb-4">Add Gallery Photo</h2>
              <form onSubmit={handleSaveGallery} className="space-y-3.5">
                <Input label="Photo Title" value={galleryForm.title} onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })} required />
                <Input label="Category" value={galleryForm.category} onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })} />
                <label className="flex items-center justify-center gap-2 px-4 py-4 border-2 border-dashed border-parchment-300 rounded-xl cursor-pointer hover:border-terracotta-400 text-xs font-semibold text-ink-700 bg-white/70">
                  <Upload size={15} /> Upload Image → Drive JSON
                  <input type="file" accept="image/*" onChange={handleGalleryImageSelect} className="hidden" />
                </label>
                {galleryForm.image && (
                  <img src={galleryForm.image} alt="Preview" className="h-36 w-full object-cover rounded-xl" />
                )}
                <Button type="submit" className="w-full">Save Photo &amp; Queue</Button>
              </form>
            </Card>
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4 content-start">
              {gallery.map((item) => (
                <Card key={item.id} padding="none" className="overflow-hidden">
                  <img src={item.image} alt={item.title} className="h-32 w-full object-cover" />
                  <div className="p-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{item.title}</span>
                    <button onClick={() => handleDeleteGallery(item.id)} className="text-red-700 hover:opacity-80" aria-label="Delete photo">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5">
              <h2 className="display-heading text-2xl mb-4">Add Guest Note</h2>
              <form onSubmit={handleSaveReview} className="space-y-3.5">
                <Input label="Guest Name" value={reviewForm.name} onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })} required />
                <Input label="Location" placeholder="Kolkata" value={reviewForm.location} onChange={(e) => setReviewForm({ ...reviewForm, location: e.target.value })} />
                <Input label="Rating (1-5)" type="number" min="1" max="5" value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })} />
                <Textarea label="Guest Note" rows={3} value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} required />
                <Button type="submit" className="w-full">Save Note &amp; Queue</Button>
              </form>
            </Card>
            <div className="lg:col-span-7 space-y-3">
              {testimonials.map((t) => (
                <Card key={t.id} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-serif italic text-sm text-ink-800">“{t.text}”</p>
                    <p className="text-xs font-semibold text-ink-600 mt-1.5">— {t.name} ({t.location}) • {t.rating}★</p>
                  </div>
                  <button onClick={() => handleDeleteReview(t.id)} className="text-red-700 p-1" aria-label="Delete review">
                    <Trash2 size={15} />
                  </button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* AVAILABILITY */}
        {activeTab === 'availability' && (
          <Card className="max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => calMonth === 0 ? (setCalMonth(11), setCalYear((y) => y - 1)) : setCalMonth((m) => m - 1)} className="p-1.5 rounded-full hover:bg-parchment-200"><ChevronLeft size={18} /></button>
              <h2 className="display-heading text-2xl">
                {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(calYear, calMonth, 1))}
              </h2>
              <button onClick={() => calMonth === 11 ? (setCalMonth(0), setCalYear((y) => y + 1)) : setCalMonth((m) => m + 1)} className="p-1.5 rounded-full hover:bg-parchment-200"><ChevronRight size={18} /></button>
            </div>
            <p className="text-xs text-ink-600 mb-3">Click any date to cycle: Available → Limited → Booked (auto-queued to Drive JSON).</p>
            <div className="grid grid-cols-7 gap-1.5">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => (
                <div key={w} className="text-[10px] font-bold text-center text-ink-500 uppercase">{w}</div>
              ))}
              {calDays.map((c) =>
                c.day === null ? <div key={c.iso} /> : (
                  <button
                    key={c.iso}
                    onClick={() => cycleDayStatus(c.iso)}
                    className={`h-10 rounded-lg text-xs font-bold transition-colors ${
                      c.status === 'available'
                        ? 'bg-sage-200 text-ink-900'
                        : c.status === 'limited'
                        ? 'bg-parchment-300 text-ink-900'
                        : 'bg-terracotta-500 text-parchment-50'
                    }`}
                  >
                    {c.day}
                  </button>
                )
              )}
            </div>
          </Card>
        )}

        {/* INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="space-y-3">
            {contacts.length === 0 ? (
              <Card>
                <p className="text-sm text-ink-600">No inquiries yet. New submissions from the website appear here immediately and sync to Drive JSON.</p>
              </Card>
            ) : (
              contacts.map((c, i) => (
                <Card key={c.id || i}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-ink-900">{c.name}</h3>
                    <span className="text-xs text-ink-500">{c.timestamp ? formatRelativeTime(c.timestamp) : ''}</span>
                  </div>
                  <p className="text-xs text-ink-600 mb-2">{c.email} • {c.phone || 'No phone'} • {c.guests || ''} {c.preferredDates ? `• Dates: ${c.preferredDates}` : ''}</p>
                  <p className="text-sm text-ink-800">{c.message}</p>
                </Card>
              ))
            )}
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === 'settings' && (
          <Card className="max-w-2xl">
            <h2 className="display-heading text-2xl mb-4">Site &amp; Drive Settings</h2>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Site Name" value={settingsDraft.siteName} onChange={(e) => setSettingsDraft({ ...settingsDraft, siteName: e.target.value })} />
                <Input label="Tagline" value={settingsDraft.tagline} onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })} />
              </div>
              <Textarea label="About Description" rows={3} value={settingsDraft.about} onChange={(e) => setSettingsDraft({ ...settingsDraft, about: e.target.value })} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Contact Email" value={settingsDraft.email} onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })} />
                <Input label="Address" value={settingsDraft.address} onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Drive Folder Name" value={settingsDraft.driveFolderName || API_CONFIG.DRIVE_FOLDER_NAME} onChange={(e) => setSettingsDraft({ ...settingsDraft, driveFolderName: e.target.value })} />
                <Input label="Drive Owner Email" value={settingsDraft.driveOwnerEmail || API_CONFIG.DRIVE_OWNER_EMAIL} onChange={(e) => setSettingsDraft({ ...settingsDraft, driveOwnerEmail: e.target.value })} />
              </div>
              <Button type="submit">Save Settings &amp; Queue Sync</Button>
            </form>
          </Card>
        )}
      </main>
    </div>
  );
};
