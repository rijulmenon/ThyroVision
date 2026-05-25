export default function ScrollIndicator() {
  return (
    <div className="thyro-scroll-indicator mt-16 flex flex-col items-center gap-2 select-none opacity-60">
      <span className="text-xs tracking-[0.18em] uppercase text-slate-400 dark:text-slate-500">
        Scroll
      </span>
      <div
        style={{
          width: '22px',
          height: '34px',
          border: '1.5px solid currentColor',
          borderRadius: '11px',
          display: 'flex',
          justifyContent: 'center',
          color: 'rgb(148 163 184)', /* slate-400 */
        }}
      >
        <div
          style={{
            width: '3px',
            height: '7px',
            background: 'currentColor',
            borderRadius: '2px',
            marginTop: '5px',
            animation: 'thyroScrollDot 1.6s ease-in-out infinite',
          }}
        />
      </div>
    </div>
  )
}
