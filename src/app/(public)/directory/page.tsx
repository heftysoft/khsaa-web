"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarWithUrl } from "@/components/ui/avatar-with-url";
import {
  Facebook,
  Linkedin,
  Twitter,
  Instagram,
  Mail,
  Phone,
  GraduationCap,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAlumni } from "@/hooks/use-alumni";

// Alumni profile type matching the Supabase query response
interface AlumniProfile {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  profile: {
    passingYear: number | null;
    occupation: string | null;
    designation: string | null;
    employerName: string | null;
    photo: string | null;
    socialLinks: {
      facebook?: string;
      linkedin?: string;
      twitter?: string;
      instagram?: string;
    } | null;
    presentAddress: string | null;
    mobileNumber: string | null;
    membershipType: "LIFETIME" | "HONORABLE" | "GENERAL" | null;
  } | null;
}

// Add this new component for the badge
const MembershipBadge = ({ type }: { type: string }) => {
  const badgeStyles = {
    LIFETIME: "bg-gradient-to-r from-amber-500 to-yellow-500 text-white",
    HONORABLE: "bg-gradient-to-r from-blue-500 to-cyan-500 text-white",
    GENERAL: "bg-gradient-to-r from-green-500 to-emerald-500 text-white",
  }[type];

  const badgeText = {
    LIFETIME: "Lifetime Member",
    HONORABLE: "Honorable Member",
    GENERAL: "General Member",
  }[type];

  return (
    <div
      className={`absolute top-4 right-4 z-20 px-3 py-1 rounded-full text-xs font-semibold ${badgeStyles}`}
    >
      {badgeText}
    </div>
  );
};

export default function DirectoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 9;

  // Use React Query hook for alumni data
  const { data, isLoading, error } = useAlumni(currentPage, limit);
  
  const alumni: AlumniProfile[] = data?.alumni || [];
  const pagination = data?.pagination || {
    total: 0,
    pages: 0,
    currentPage: 1,
    limit: 9,
  };

  const fetchAlumni = (page: number) => {
    setCurrentPage(page);
  };

  const filteredAlumni = alumni.filter((member) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      member.name?.toLowerCase().includes(searchLower) ||
      member.profile?.occupation?.toLowerCase().includes(searchLower) ||
      member.profile?.employerName?.toLowerCase().includes(searchLower) ||
      member.profile?.passingYear?.toString().includes(searchQuery)
    );
  });

  const LoadingSkeleton = () => (
    <>
      {[1, 2, 3].map((i) => (
        <Card key={i} className="group">
          <CardHeader className="relative">
            <div className="relative z-20 flex flex-col items-center text-center pt-8">
              <Skeleton className="h-24 w-24 rounded-full" />
              <Skeleton className="h-6 w-32 mt-4" />
              <Skeleton className="h-4 w-24 mt-2" />
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-4 w-full" />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );

  return (
    <div className="container mx-auto py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold mb-8">Alumni Directory</h1>
        <div className="mb-6">
          <Input
            type="text"
            placeholder="Search by name, occupation, company, or graduation year"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <LoadingSkeleton />
          ) : filteredAlumni.length > 0 ? (
            filteredAlumni.map((member) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader className="relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                    {member.profile?.membershipType && (
                      <MembershipBadge type={member.profile.membershipType} />
                    )}
                    <div className="relative z-20 flex flex-col items-center text-center pt-8">
                      <AvatarWithUrl
                        src={member.profile?.photo}
                        alt={member.name || ""}
                        fallback={member.name?.charAt(0) || ""}
                        className="h-24 w-24 border-4 border-white shadow-xl"
                      />
                      <CardTitle className="mt-4 text-white">
                        {member.name?.toUpperCase()}
                      </CardTitle>
                      {member.profile?.designation && (
                        <p className="text-sm text-white/90 mt-1">
                          {member.profile.designation}
                        </p>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        {member.profile?.passingYear && (
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 text-muted-foreground" />
                            <p className="text-sm font-medium">
                              Class of {member.profile.passingYear}
                            </p>
                          </div>
                        )}
                        {member.profile?.occupation && (
                          <div className="flex items-center gap-2">
                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                              {member.profile.occupation}
                            </p>
                          </div>
                        )}
                        {member.profile?.employerName && (
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                              {member.profile.employerName}
                            </p>
                          </div>
                        )}
                        {member.profile?.mobileNumber && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <a href={`tel:${member.profile.mobileNumber}`}>
                              <p className="text-sm text-muted-foreground hover:underline">
                                {member.profile.mobileNumber}
                              </p>
                            </a>
                          </div>
                        )}
                        {member.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <a href={`mailto:${member.email}`}>
                              <p className="text-sm text-muted-foreground hover:underline">
                                {member.email}
                              </p>
                            </a>
                          </div>
                        )}
                      </div>

                      {member.profile?.socialLinks && (
                        <div className="flex items-center gap-2 pt-2 border-t">
                          {member.profile.socialLinks.facebook && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:text-[#1877F2]"
                              asChild
                            >
                              <a
                                href={member.profile.socialLinks.facebook}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Facebook className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                          {member.profile.socialLinks.linkedin && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:text-[#0A66C2]"
                              asChild
                            >
                              <a
                                href={member.profile.socialLinks.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Linkedin className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                          {member.profile.socialLinks.twitter && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:text-[#1DA1F2]"
                              asChild
                            >
                              <a
                                href={member.profile.socialLinks.twitter}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Twitter className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                          {member.profile.socialLinks.instagram && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:text-[#E4405F]"
                              asChild
                            >
                              <a
                                href={member.profile.socialLinks.instagram}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Instagram className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : error ? (
            <div className="col-span-3 text-center space-y-2 py-8">
              <p className="text-lg font-semibold text-destructive">Error loading alumni</p>
              <p className="text-sm text-muted-foreground">
                {error instanceof Error ? error.message : 'Unknown error occurred'}
              </p>
              <p className="text-xs text-muted-foreground mt-4">
                If you see an RLS policy error, ensure the "Public can read verified profiles" policy is configured in Supabase.
              </p>
            </div>
          ) : (
            <div className="col-span-3 text-center py-8">
              <p className="text-muted-foreground">No alumni found</p>
              <p className="text-sm text-muted-foreground mt-2">
                There are no verified alumni members to display.
              </p>
            </div>
          )}
        </div>

        {!searchQuery && pagination.pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchAlumni(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1 || isLoading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
              (page) => (
                <Button
                  key={page}
                  variant={
                    pagination.currentPage === page ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => fetchAlumni(page)}
                  disabled={isLoading}
                  className="w-8"
                >
                  {page}
                </Button>
              )
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchAlumni(pagination.currentPage + 1)}
              disabled={
                pagination.currentPage === pagination.pages || isLoading
              }
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
