'use client';

import { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function TakedownPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    institution: '',
    officialEmail: '',
    reviewUrl: '',
    reason: 'DEFAMATION',
    details: '',
  });

  // Coming from a review's Report button, its address is already known.
  useEffect(() => {
    const url = new URLSearchParams(window.location.search).get('url');
    if (url?.startsWith('/') && !url.startsWith('//')) {
      setFormData((d) => ({ ...d, reviewUrl: `${window.location.origin}${url}` }));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/api/takedown', 'POST', formData);
      setSubmitted(true);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-primary-soft text-primary flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-display font-bold">Request Received</h1>
        <p className="text-sm text-text-muted max-w-md mx-auto">
          We have your notice and will look at it.
        </p>
        <Button href="/" variant="secondary">
          Return to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-4 text-star">
        <ShieldAlert className="w-8 h-8" />
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-text">Content & Takedown Request</h1>
      </div>

      <p className="text-sm text-text-muted mb-8 leading-relaxed">
        If a review names you or your institution, states something false, shares private details or copies your work, tell us here. You do not need an account.
      </p>

      <form onSubmit={handleSubmit} className="card p-6 lg:p-8 space-y-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextInput
            label="Your name"
            placeholder="Full name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <TextInput
            label="Institution, or “Individual”"
            placeholder="e.g. Registrar Office, NUST"
            value={formData.institution}
            onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
            required
          />
        </div>

        <TextInput
          label="Your email"
          placeholder="name@institution.edu.pk"
          type="email"
          value={formData.officialEmail}
          onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
          helperText="For an institution, use its official address. We may ask you to show who you are."
          required
        />

        <TextInput
          label="URL of Contested Review or Listing"
          placeholder="https://univox.pk/universities/1..."
          type="url"
          value={formData.reviewUrl}
          onChange={(e) => setFormData({ ...formData, reviewUrl: e.target.value })}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text">Primary Grounds for Request</label>
          <select
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className="h-12 px-4 rounded-[12px] bg-surface border border-border text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="DEFAMATION">Unsubstantiated Personal Attack / Slander</option>
            <option value="FALSE_FACTS">Verifiable Factual Error in Fee / Accreditation Data</option>
            <option value="PRIVACY_VIOLATION">Disclosure of Non-Public Personal Phone/Address</option>
            <option value="COPYRIGHT">Copyright or Trademark Infringement</option>
            <option value="OTHER">Other Institutional Dispute</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text">Detailed Explanation & Evidentiary Proof</label>
          <textarea
            rows={5}
            placeholder="Please specify which statements are contested and reference official institutional policies or documents..."
            value={formData.details}
            onChange={(e) => setFormData({ ...formData, details: e.target.value })}
            className="w-full p-4 rounded-xl border border-border bg-surface text-text text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            required
          />
        </div>

        {error && <p role="alert" className="text-sm text-danger">{error}</p>}

        <Button type="submit" variant="primary" className="w-full">
          Submit Formal Notice
        </Button>
      </form>
    </div>
  );
}

