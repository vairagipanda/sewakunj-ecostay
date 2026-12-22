import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Lock, LogIn, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { Input, Button } from '@/components/common';
import { useAdminStore } from '@/store';
import { SITE_CONFIG } from '@/config';

export const AdminLogin: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAdminStore();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ password: string }>();

  const onSubmit = async (data: { password: string }) => {
    setIsLoading(true);
    try {
      const success = await login(data.password);
      if (success) {
        toast.success('Welcome to Sewakunj Admin!');
      } else {
        toast.error('Invalid password. Please try again.');
      }
    } catch {
      toast.error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-parchment-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full organic-card p-8 sm:p-10">
        <div className="text-center mb-7">
          <img
            src={SITE_CONFIG.defaultLogo}
            alt="Sewakunj Eco Stay"
            className="h-16 w-auto object-contain mx-auto mb-4"
          />
          <h1 className="display-heading text-4xl text-ink-900 mb-1">Admin Panel</h1>
          <p className="text-sm text-ink-600">Sewakunj Eco Stay • Drive JSON &amp; Queue Manager</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            {...register('password', { required: 'Password is required' })}
            type="password"
            label="Admin Password"
            placeholder="Enter password"
            error={errors.password?.message}
            required
            leftIcon={<Lock size={16} />}
          />

          <Button type="submit" isLoading={isLoading} className="w-full" leftIcon={<LogIn size={16} />}>
            Sign In to Dashboard
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-parchment-200 flex items-center justify-between text-xs text-ink-600">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-terracotta-600 font-medium">
            <ArrowLeft size={14} /> Back to site
          </Link>
          <span>Google Drive JSON Sync</span>
        </div>
      </div>
    </div>
  );
};
