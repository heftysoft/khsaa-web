'use client';

import { useState } from 'react';
import { useSession } from '@/hooks/use-session';
import { useProfile, useUpdateProfile } from '@/hooks/use-profile';
import { useRouter } from 'next/navigation';
import { uploadAvatar, uploadSignature } from '@/lib/api/upload-helpers';
import { useDisplayableUrl } from '@/hooks/use-displayable-url';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';

export default function ProfilePage() {
  const { session } = useSession();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signature, setSignature] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  
  // Get displayable URLs for images (handles private bucket signed URLs)
  const { url: signatureUrl } = useDisplayableUrl(profile?.signature);
  const { url: photoUrl } = useDisplayableUrl(profile?.photo);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session?.user) return;
    
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      
      // Handle social links
      const socialLinks = {
        facebook: formData.get('socialLinks.facebook') as string || null,
        linkedin: formData.get('socialLinks.linkedin') as string || null,
        twitter: formData.get('socialLinks.twitter') as string || null,
        instagram: formData.get('socialLinks.instagram') as string || null,
      };
      
      // Upload files first if they exist
      let signatureUrl = profile?.signature || null;
      if (signature) {
        signatureUrl = await uploadSignature(signature, session.user.id);
      }

      let photoUrl = profile?.photo || null;
      if (photo) {
        photoUrl = await uploadAvatar(photo, session.user.id);
      }

      // Prepare update data
      const updateData: Record<string, unknown> = {
        name: formData.get('name') as string,
        fatherName: formData.get('fatherName') as string,
        motherName: formData.get('motherName') as string,
        mobileNumber: formData.get('mobileNumber') as string,
        birthday: formData.get('birthday') as string,
        nationality: formData.get('nationality') as string,
        religion: formData.get('religion') as string,
        sscRegNumber: formData.get('sscRegNumber') as string,
        sscRollNumber: formData.get('sscRollNumber') as string,
        passingYear: parseInt(formData.get('passingYear') as string),
        occupation: formData.get('occupation') as string || null,
        employerName: formData.get('employerName') as string || null,
        designation: formData.get('designation') as string || null,
        employerAddress: formData.get('employerAddress') as string || null,
        presentAddress: formData.get('presentAddress') as string,
        permanentAddress: formData.get('permanentAddress') as string,
        socialLinks,
        reference: formData.get('reference') as string || null,
      };

      if (signatureUrl) updateData.signature = signatureUrl;
      if (photoUrl) updateData.photo = photoUrl;

      await updateProfile.mutateAsync(updateData);

      toast.success('Success', {
        description: 'Profile updated successfully',
      });
      
      // Redirect based on status
      if (profile?.status === 'VERIFIED') {
        router.push('/dashboard');
      } else {
        router.push('/dashboard/membership');
      }
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to update profile',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = (type: 'signature' | 'photo') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        if (type === 'signature') {
          setSignature(file);
        } else {
          setPhoto(file);
        }
      }
    };
    input.click();
  };

  const getButtonText = () => {
    if (isSubmitting) return 'Submitting...';
    switch (profile?.status) {
      case 'INPROGRESS':
        return 'Profile Under Review';
      case 'VERIFIED':
        return 'Update Profile';
      case 'REJECTED':
        return 'Re-submit for Verification';
      default:
        return 'Submit for Verification';
    }
  };

  if (profileLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-4xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>Complete Your Profile</CardTitle>
          <CardDescription>
            {profile?.status === 'INPROGRESS' 
              ? 'Your profile is currently under review'
              : 'Please provide all required information to verify your account'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {profile?.status === 'REJECTED' && (
            <Alert className="mb-6 bg-red-50" variant="destructive">
              <AlertDescription>
                Your profile was rejected. Reason: {profile.rejectionReason || 'Unknown reason'}
                Please update the required information and submit again.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <fieldset disabled={profile?.status === 'INPROGRESS'} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label>Full Name *</label>
                  <Input name="name" required defaultValue={profile?.name || session?.user?.email?.split('@')[0] || ''} />
                </div>

                <div className="space-y-2">
                  <label>Father&apos;s Name *</label>
                  <Input name="fatherName" required defaultValue={profile?.fatherName || ''} />
                </div>

                <div className="space-y-2">
                  <label>Mother&apos;s Name *</label>
                  <Input name="motherName" required defaultValue={profile?.motherName || ''} />
                </div>

                <div className="space-y-2">
                  <label>Mobile Number *</label>
                  <Input name="mobileNumber" type="tel" required defaultValue={profile?.mobileNumber || ''} />
                </div>

                <div className="space-y-2">
                  <label>Email *</label>
                  <Input name="email" type="email" required defaultValue={session?.user?.email || ''} disabled />
                </div>

                <div className="space-y-2">
                  <label>Birthday *</label>
                  <Input 
                    name="birthday" 
                    type="date" 
                    required 
                    defaultValue={profile?.birthday ? new Date(profile.birthday).toISOString().split('T')[0] : ''} 
                  />
                </div>

                <div className="space-y-2">
                  <label>Nationality *</label>
                  <Input name="nationality" required defaultValue={profile?.nationality || ''} />
                </div>

                <div className="space-y-2">
                  <label>Religion *</label>
                  <Input name="religion" required defaultValue={profile?.religion || ''} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label>SSC Registration Number *</label>
                  <Input name="sscRegNumber" required defaultValue={profile?.sscRegNumber || ''} />
                </div>

                <div className="space-y-2">
                  <label>SSC Roll Number *</label>
                  <Input name="sscRollNumber" required defaultValue={profile?.sscRollNumber || ''} />
                </div>

                <div className="space-y-2">
                  <label>Passing Year *</label>
                  <Input name="passingYear" type="number" required defaultValue={profile?.passingYear || ''} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label>Occupation</label>
                  <Input name="occupation" defaultValue={profile?.occupation || ''} />
                </div>

                <div className="space-y-2">
                  <label>Employer Name</label>
                  <Input name="employerName" defaultValue={profile?.employerName || ''} />
                </div>

                <div className="space-y-2">
                  <label>Designation</label>
                  <Input name="designation" defaultValue={profile?.designation || ''} />
                </div>
              </div>

              <div className="space-y-2">
                <label>Employer Address</label>
                <Textarea name="employerAddress" defaultValue={profile?.employerAddress || ''} />
              </div>

              {/* Add Present & Permanent Address */}
              <div className="space-y-2">
                <label>Present Address *</label>
                <Textarea 
                  name="presentAddress" 
                  required 
                  defaultValue={profile?.presentAddress || ''} 
                  placeholder="Your current residential address"
                />
              </div>

              <div className="space-y-2">
                <label>Permanent Address *</label>
                <Textarea 
                  name="permanentAddress" 
                  required 
                  defaultValue={profile?.permanentAddress || ''} 
                  placeholder="Your permanent residential address"
                />
              </div>

              {/* Add Social Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label>Facebook Profile</label>
                  <Input 
                    name="socialLinks.facebook" 
                    type="url" 
                    placeholder="https://facebook.com/username"
                    defaultValue={profile?.socialLinks?.facebook || ''} 
                  />
                </div>

                <div className="space-y-2">
                  <label>LinkedIn Profile</label>
                  <Input 
                    name="socialLinks.linkedin" 
                    type="url" 
                    placeholder="https://linkedin.com/in/username"
                    defaultValue={profile?.socialLinks?.linkedin || ''} 
                  />
                </div>

                <div className="space-y-2">
                  <label>Twitter Profile</label>
                  <Input 
                    name="socialLinks.twitter" 
                    type="url" 
                    placeholder="https://twitter.com/username"
                    defaultValue={profile?.socialLinks?.twitter || ''} 
                  />
                </div>

                <div className="space-y-2">
                  <label>Instagram Profile</label>
                  <Input 
                    name="socialLinks.instagram" 
                    type="url" 
                    placeholder="https://instagram.com/username"
                    defaultValue={profile?.socialLinks?.instagram || ''} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label>Reference</label>
                <Input name="reference" defaultValue={profile?.reference || ''} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label>Signature *</label>
                  <div 
                    className={`relative group border rounded-md overflow-hidden ${
                      profile?.status !== 'INPROGRESS' ? 'cursor-pointer' : ''
                    }`}
                    onClick={() => profile?.status !== 'INPROGRESS' && handleFileSelect('signature')}
                  >
                    {signatureUrl ? (
                      <>
                        <Image 
                          src={signatureUrl} 
                          alt="Signature" 
                          width={200} 
                          height={100} 
                          className="w-full h-[100px] object-contain"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white text-sm">Click to replace</p>
                        </div>
                      </>
                    ) : (
                      <div className="h-[100px] bg-muted flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        <span className="ml-2 text-sm text-muted-foreground">Click to upload signature</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label>Photo *</label>
                  <div 
                    className={`relative group border rounded-md overflow-hidden ${
                      profile?.status !== 'INPROGRESS' ? 'cursor-pointer' : ''
                    }`}
                    onClick={() => profile?.status !== 'INPROGRESS' && handleFileSelect('photo')}
                  >
                    {photoUrl ? (
                      <>
                        <Image 
                          src={photoUrl} 
                          alt="Profile Photo" 
                          width={150} 
                          height={150} 
                          className="w-full h-[150px] object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white text-sm">Click to replace</p>
                        </div>
                      </>
                    ) : (
                      <div className="h-[150px] bg-muted flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        <span className="ml-2 text-sm text-muted-foreground">Click to upload photo</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </fieldset>

            <Button 
              type="submit" 
              disabled={isSubmitting || profile?.status === 'INPROGRESS'} 
              className="w-full"
            >
              {getButtonText()}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}