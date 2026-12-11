import React from 'react';
import PageHeader from '../components/PageHeader.jsx';
import IdentityVerificationPortal from '../components/IdentityVerificationPortal.jsx';

export default function VoterRegistrationPage(props) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Voter Identity Verification"
        description="Two-step KYC workflow: Step 1 document OCR & authenticity scan, followed by Step 2 Authorized Verifier approval."
      />
      <IdentityVerificationPortal {...props} />
    </div>
  );
}
