import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {

  return (
    <footer className="relative w-full text-white">
      {/* Decorative Gold SVG Divider — transparent above the curve, dark below */}
      <svg viewBox="0 0 1440 40" className="w-full block" xmlns="http://www.w3.org/2000/svg" style={{ marginBottom: '-1px' }}>
        {/* Dark fill below the golden curve — this IS the footer's background start */}
        <path d="M0,20 Q360,0 720,20 T1440,20 L1440,40 L0,40 Z" fill="#0F1F16" />
        {/* Gold decorative stroke on the curve */}
        <path d="M0,20 Q360,0 720,20 T1440,20" stroke="#D4A827" fill="none" strokeWidth="1.5" />
      </svg>

      <div className="bg-dark w-full px-6 py-12 text-center flex flex-col items-center justify-center space-y-6">
        {/* School Crest Logo — cropped to badge area */}
        <div
          className="w-[28rem] max-w-[90vw] mx-auto overflow-hidden opacity-80 hover:opacity-100 transition-opacity duration-200"
          style={{ aspectRatio: '474.41 / 139.49' }}
          role="img"
          aria-label="RVFMHS Crest"
        >
          <img
            src="/homeofthevictors.svg"
            alt=""
            aria-hidden="true"
            onError={(e) => { e.target.closest('div').style.display = 'none' }}
            style={{
              width: '157.93%',
              height: 'auto',
              transform: 'translate(-16.91%, -12.70%)',
              display: 'block',
              pointerEvents: 'none'
            }}
          />
        </div>

        {/* School Information */}
        <div className="space-y-2">
          <h2 className="font-display text-lg md:text-xl tracking-widest text-white uppercase">
            Rodolfo V. Feliciano Memorial High School
          </h2>
          <p className="font-body italic text-accent text-sm md:text-base">
            Home of the Victors
          </p>
        </div>

        {/* Muted Legal/Copyright text */}
        <div className="pt-6 border-t border-white/5 w-full max-w-md space-y-2">
          <p className="font-body text-xs text-muted/80 tracking-wide">
            &copy; {new Date().getFullYear()} Rodolfo V. Feliciano Memorial High School. All rights reserved.
          </p>
          <p className="font-body text-xs text-accent/85 tracking-wide">
            Developed by{' '}
            <Link to="/home/credits" className="underline hover:text-accent transition-colors duration-200">
              Charles Gideon
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
