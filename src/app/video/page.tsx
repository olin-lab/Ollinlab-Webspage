import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ollinlab | Video',
  robots: {
    index: false,
    follow: false,
  },
};

export default function VideoPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0a0a0a',
      padding: '1rem',
    }}>
      <video
        controls
        autoPlay
        playsInline
        style={{
          maxWidth: '100%',
          maxHeight: '90vh',
          borderRadius: '8px',
        }}
      >
        <source src="/demo-video.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
