# 🎯 Implementation Guide for Sewakunj Eco Stay Website

## 📋 What's Complete

### ✅ Backend & Infrastructure
- ✅ Google Apps Script (complete & professional)
- ✅ API service layer
- ✅ State management (Zustand)
- ✅ Type definitions (TypeScript)
- ✅ Configuration system
- ✅ Utility functions
- ✅ Custom hooks

### ✅ Core Components
- ✅ Button component
- ✅ Input component
- ✅ Textarea component
- ✅ Card component
- ✅ Modal component
- ✅ Loading & Skeleton components

### ✅ Project Setup
- ✅ Package.json with all dependencies
- ✅ Vite configuration
- ✅ TypeScript configuration
- ✅ Tailwind CSS configuration
- ✅ PostCSS configuration
- ✅ Main CSS file
- ✅ HTML template

## 🚧 Components to Create

You need to create these components to complete the website:

### 1. Layout Components

#### src/components/layout/Header.tsx
```typescript
- Logo
- Navigation menu (Home, Rooms, Gallery, Contact)
- Mobile menu toggle
- Sticky header on scroll
- Phone & Email in header
```

#### src/components/layout/Footer.tsx
```typescript
- Company info
- Contact details
- Social media links
- Quick links
- Copyright
```

### 2. Home Page Components

#### src/components/home/Hero.tsx
```typescript
- Full-screen hero with background image
- Headline & tagline
- CTA buttons
- Scroll indicator
```

#### src/components/home/FeaturedRooms.tsx
```typescript
- Show 3 featured rooms
- Room cards with image, price, amenities
- "View All Rooms" button
```

#### src/components/home/Features.tsx
```typescript
- Grid of features (4-6 items)
- Icons + titles + descriptions
- e.g., "Eco-Friendly", "Mountain Views", "Organic Food"
```

#### src/components/home/Testimonials.tsx
```typescript
- Carousel or grid of testimonials
- Customer name, photo, rating, quote
- Auto-play or manual navigation
```

#### src/components/home/Gallery Preview.tsx
```typescript
- 6-image grid
- "View Full Gallery" button
- Lightbox on click
```

### 3. Rooms Page Components

#### src/components/rooms/RoomCard.tsx
```typescript
- Image
- Name, description (truncated)
- Price with unit
- Amenities badges
- Badge (Popular, Premium, etc.)
- "Book Now" / "Inquire" button
```

#### src/components/rooms/RoomsList.tsx
```typescript
- Grid of room cards
- Filter/sort options (optional)
- Responsive grid (1, 2, 3 columns)
```

### 4. Gallery Page Components

#### src/components/gallery/GalleryGrid.tsx
```typescript
- Masonry or grid layout
- Image titles
- Click to open lightbox
- Category filters (optional)
```

#### src/components/gallery/Lightbox.tsx
```typescript
- Full-screen image viewer
- Next/Previous navigation
- Close button
- Keyboard navigation (ESC, arrows)
```

### 5. Contact Page Components

#### src/components/contact/ContactForm.tsx
```typescript
- Name, Email, Phone fields
- Number of guests
- Message textarea
- Submit button
- Form validation
- Success/error messages
```

#### src/components/contact/ContactInfo.tsx
```typescript
- Address with map link
- Phone numbers (clickable)
- Email (clickable)
- Business hours
```

### 6. Admin Panel Components

#### src/pages/AdminPage.tsx
```typescript
Main admin layout with:
- Login screen (if not authenticated)
- Sidebar navigation
- Routes to different admin sections
```

#### src/components/admin/AdminLogin.tsx
```typescript
- Password input
- Login button
- Error handling
```

#### src/components/admin/AdminSidebar.tsx
```typescript
- Navigation menu
- Dashboard, Rooms, Gallery, Testimonials, Settings, Contacts
- Logout button
- Active state highlighting
```

#### src/components/admin/RoomManager.tsx
```typescript
- List of rooms with edit/delete buttons
- "Add New Room" button
- Room form modal:
  * Name, description
  * Price, price unit
  * Image upload
  * Badge
  * Amenities (multi-input)
  * Max guests, bed type, size
  * Save/Cancel buttons
```

#### src/components/admin/GalleryManager.tsx
```typescript
- Grid of gallery images
- "Add New Image" button
- Image form modal:
  * Title
  * Image upload
  * Category
  * Save/Cancel buttons
- Delete confirmation
```

#### src/components/admin/TestimonialManager.tsx
```typescript
- List of testimonials
- "Add New Testimonial" button
- Testimonial form modal:
  * Name, location
  * Rating (stars)
  * Text
  * Avatar URL
  * Save/Cancel buttons
- Edit/Delete buttons
```

#### src/components/admin/SettingsManager.tsx
```typescript
- Form with all site settings:
  * Site name, tagline
  * About text
  * Address
  * Email
  * Phones (multi-input)
  * Logo URL
  * Social media links
- Save button
```

#### src/components/admin/ContactsView.tsx
```typescript
- Table of contact form submissions
- Columns: Date, Name, Email, Phone, Message
- Click to view full details
- Export option (optional)
```

### 7. Page Components

#### src/pages/HomePage.tsx
```typescript
- Layout with Header & Footer
- Hero section
- Featured Rooms section
- Features section
- Testimonials section
- Gallery Preview section
- CTA section
```

#### src/pages/RoomsPage.tsx
```typescript
- Layout with Header & Footer
- Page title
- Rooms list/grid
```

#### src/pages/GalleryPage.tsx
```typescript
- Layout with Header & Footer
- Page title
- Gallery grid
- Lightbox
```

#### src/pages/ContactPage.tsx
```typescript
- Layout with Header & Footer
- Page title
- Contact form
- Contact info
- Optional: Embedded map
```

## 🎨 Design Guidelines

### Colors
- Primary: Green (#16a34a) - nature theme
- Secondary: Yellow/Gold (#eab308) - warmth
- Neutrals: Grays for text and backgrounds

### Typography
- Headings: Playfair Display (serif)
- Body: Inter (sans-serif)

### Spacing
- Section padding: 16-24 units (py-16 md:py-24)
- Container: max-w-7xl
- Consistent gaps: 4, 6, 8 units

### Images
- Use aspect-ratio classes
- Lazy loading
- Alt text for accessibility

### Animations
- Fade in on scroll
- Hover effects on cards
- Smooth transitions (200-300ms)

## 🔧 Helper Tips

### Image Upload in Admin
```typescript
import { uploadImage } from '@/utils';

const handleImageUpload = async (file: File) => {
  const result = await uploadImage(file);
  if (result.success) {
    setImageUrl(result.url);
  } else {
    toast.error(result.error);
  }
};
```

### Form Handling
```typescript
import { useForm } from 'react-hook-form';

const { register, handleSubmit, formState: { errors } } = useForm();

const onSubmit = async (data) => {
  // Submit to API
};
```

### Toast Notifications
```typescript
import { toast } from 'sonner';

toast.success('Room saved successfully!');
toast.error('Failed to save room');
toast.loading('Saving...');
```

### Protected Admin Routes
```typescript
import { useAdminStore } from '@/store';
import { Navigate } from 'react-router-dom';

const { isAuthenticated } = useAdminStore();

if (!isAuthenticated) {
  return <Navigate to="/admin/login" />;
}
```

## 📱 Responsive Design

- Mobile: < 640px (sm)
- Tablet: 640px - 1024px (md, lg)
- Desktop: > 1024px (xl)

Use Tailwind's responsive prefixes:
- `sm:`, `md:`, `lg:`, `xl:`

## 🚀 Next Steps

1. Create all component files listed above
2. Test each component individually
3. Integrate components into pages
4. Test the complete website
5. Deploy using Vercel/Netlify
6. Configure your Google Sheet
7. Test admin panel functionality
8. Add real content and images

## 💡 Pro Tips

- Use the provided skeleton loaders while data is loading
- Implement error boundaries for better error handling
- Add loading states to all async operations
- Test on mobile devices thoroughly
- Optimize images before uploading
- Use the provided utility functions
- Follow the existing code patterns
- Add comments for complex logic

## 📚 Resources

- Tailwind CSS: https://tailwindcss.com/docs
- React Router: https://reactrouter.com/
- React Hook Form: https://react-hook-form.com/
- Lucide Icons: https://lucide.dev/
- Framer Motion: https://www.framer.com/motion/

---

This is a complete professional website framework. All the hard infrastructure work is done.
Now you just need to create the UI components following this guide!
