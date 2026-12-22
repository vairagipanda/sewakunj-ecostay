import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowRight, CheckCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { submitContact } from '@/services/api';
import { useSiteStore } from '@/store';
import type { Contact } from '@/types';

interface ContactFormProps {
  preferredDatesValue?: string;
}

export const ContactForm: React.FC<ContactFormProps> = ({ preferredDatesValue }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const { addContactLocal } = useSiteStore();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<Contact>({
    defaultValues: {
      adults: '2 Adults',
      children: '0 Children',
    },
  });

  useEffect(() => {
    if (preferredDatesValue) {
      setValue('preferredDates', preferredDatesValue);
    }
  }, [preferredDatesValue, setValue]);

  const onSubmit = async (data: Contact) => {
    setIsSubmitting(true);
    try {
      const payload: Contact = {
        ...data,
        id: `inq_${Date.now()}`,
        guests: data.guests || `${data.adults || '2 Adults'}, ${data.children || '0 Children'}`,
        timestamp: new Date().toISOString(),
      };

      // Optimistic local save + IndexedDB queue push to Google Drive JSON
      await addContactLocal(payload);
      const result = await submitContact(payload);

      if (result.success) {
        setSuccess(true);
        toast.success('Inquiry saved & queued for confirmation!');
        reset({ adults: '2 Adults', children: '0 Children' });
        window.setTimeout(() => setSuccess(false), 5000);
      } else {
        toast.error(result.error || 'Could not submit inquiry.');
      }
    } catch {
      toast.error('Failed to send inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldCls =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-parchment-300 rounded-xl text-ink-900 placeholder:text-ink-500/70 focus:outline-none focus:ring-2 focus:ring-terracotta-400 focus:border-terracotta-400 transition-all';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <input
            {...register('name', { required: 'Full name is required' })}
            placeholder="Full Name"
            aria-label="Full Name"
            className={fieldCls}
          />
          {errors.name && <p className="text-[11px] text-red-700 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
            })}
            type="email"
            placeholder="Email Address"
            aria-label="Email Address"
            className={fieldCls}
          />
          {errors.email && <p className="text-[11px] text-red-700 mt-1">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <input
          {...register('phone')}
          type="tel"
          placeholder="Phone / WhatsApp"
          aria-label="Phone or WhatsApp"
          className={fieldCls}
        />
        <div className="relative">
          <input
            {...register('preferredDates')}
            placeholder="Preferred Dates"
            aria-label="Preferred Dates"
            className={`${fieldCls} pr-9`}
          />
          <Calendar
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 pointer-events-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <select {...register('adults')} aria-label="Number of Adults" className={fieldCls}>
          <option value="1 Adult">1 Adult</option>
          <option value="2 Adults">2 Adults</option>
          <option value="3 Adults">3 Adults</option>
          <option value="4 Adults">4 Adults</option>
          <option value="5+ Adults">5+ Adults</option>
        </select>
        <select {...register('children')} aria-label="Number of Children" className={fieldCls}>
          <option value="0 Children">Number of Children (0)</option>
          <option value="1 Child">1 Child</option>
          <option value="2 Children">2 Children</option>
          <option value="3+ Children">3+ Children</option>
        </select>
      </div>

      <div>
        <textarea
          {...register('message', { required: 'Please share a few details about your stay' })}
          rows={3}
          placeholder="Any Special Requests? (e.g. dietary, accessibility, early check-in)"
          aria-label="Special Requests"
          className={`${fieldCls} resize-none`}
        />
        {errors.message && <p className="text-[11px] text-red-700 mt-1">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || success}
        className="w-full pill-btn-primary py-3 text-sm sm:text-base"
      >
        {success ? (
          <>
            <CheckCircle size={17} />
            <span>Inquiry Queued &amp; Sent!</span>
          </>
        ) : (
          <>
            <span>{isSubmitting ? 'Saving...' : 'Send Inquiry'}</span>
            <ArrowRight size={17} />
          </>
        )}
      </button>
    </form>
  );
};
