import React from 'react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';

export default function NotFound() {
  return (
    <div className="pt-40 pb-28 bg-[#F8F6F1] text-center">
      <Container className="max-w-xl space-y-6">
        <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#C85A28]">
          404 — Off the Trail
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#141714]">
          This Route Doesn’t Exist
        </h1>
        <p className="text-base text-[#525852]">
          The page you are looking for may have moved or is no longer active. Let’s get you back to our expeditions.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Button href="/" variant="primary">
            Back to Home
          </Button>
          <Button href="/expeditions" variant="outline">
            Explore Expeditions
          </Button>
        </div>
      </Container>
    </div>
  );
}
