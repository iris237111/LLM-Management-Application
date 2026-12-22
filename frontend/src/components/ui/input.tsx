import React from 'react'

export function Input({ className = "", ...props }: any) {
  return (
    <input
      className={`px-3 py-2 rounded bg-zinc-800 text-white border border-zinc-700 focus:outline-none ${className}`}
      {...props}
    />
  )
}