import type { Metadata } from 'next';
import MathSite from './MathSite';
export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Page(){return <MathSite/>;}
