"use client";

import React from 'react';
import CommitteeMember from './committee-member';
import { useCommittees } from '@/hooks/use-committees';

const Committee = () => {
  const { data: members = [], isLoading } = useCommittees();

  return (
    <div className="container mx-auto py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Our Honorable Committee</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Meet the dedicated individuals who lead and guide our alumni
            association
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {isLoading ? (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              Loading committee members...
            </div>
          ) : members.length > 0 ? (
            members.map((member) => (
              <CommitteeMember key={member.id} member={member} />
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              No committee members found.
            </div>
          )}
        </div>
      </div>
  )
}

export default Committee