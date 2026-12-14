import React from 'react';
import PageHeader from '../components/PageHeader.jsx';
import IdentityVerificationPortal from '../components/IdentityVerificationPortal.jsx';

export default function VoterRegistrationPage(props) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Voter Registration"
        description="Existing two-step identity process: document submission, then authorized verifier approval. Registration rules are unchanged."
      />
      <IdentityVerificationPortal {...props} />
    </div>
  );
}
