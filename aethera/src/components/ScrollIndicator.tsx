export default function ScrollIndicator() {
  return (
    <div
      className="animate-fade-rise-delay-2 mt-20 flex flex-col items-center gap-2 select-none"
      style={{ color: '#ABABAB' }}
    >
      <span
        className="text-xs tracking-[0.15em] uppercase"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        Scroll
      </span>

      {/* Animated mouse outline */}
      <div
        className="relative flex justify-center"
        style={{
          width: '22px',
          height: '34px',
          border: '1.5px solid #ABABAB',
          borderRadius: '11px',
        }}
      >
        <div
          style={{
            width: '3px',
            height: '7px',
            background: '#ABABAB',
            borderRadius: '2px',
            marginTop: '5px',
            animation: 'scrollDot 1.6s ease-in-out infinite',
          }}
        />
      </div>

      <style>{`
        @keyframes scrollDot {
          0%   { opacity: 1; transform: translateY(0);   }
          60%  { opacity: 0; transform: translateY(10px); }
          100% { opacity: 0; transform: translateY(10px); }
        }
      `}</style>
    </div>
  )
}
