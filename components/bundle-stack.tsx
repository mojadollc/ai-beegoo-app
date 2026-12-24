import Image from 'next/image'

export function BundleStack() {
  return (
    <div className="relative mx-auto aspect-[5/4.9] w-full max-w-[520px]" aria-hidden="true">
      <div className="blueprint absolute inset-x-[6%] bottom-[3%] top-[9%] rounded-[2rem] border border-sage/15 bg-forest-soft/70" />

      <div className="absolute left-[1%] top-[22%] w-[47%] -rotate-[9deg]">
        <Image
          src="/images/books/vault-cover.png"
          alt=""
          width={900}
          height={1273}
          sizes="(min-width: 1024px) 240px, 45vw"
          className="h-auto w-full rounded-[3px] shadow-[0_30px_50px_-22px_rgba(0,0,0,0.85)]"
        />
      </div>

      <div className="absolute right-[1%] top-[23%] w-[47%] rotate-[8deg]">
        <Image
          src="/images/books/workflows-cover.png"
          alt=""
          width={900}
          height={1273}
          sizes="(min-width: 1024px) 240px, 45vw"
          className="h-auto w-full rounded-[3px] shadow-[0_30px_50px_-22px_rgba(0,0,0,0.85)]"
        />
      </div>

      <div className="absolute left-[22%] top-[1%] z-10 w-[55%] -rotate-[2deg]">
        <Image
          src="/images/books/playbook-cover.png"
          alt=""
          width={900}
          height={1273}
          sizes="(min-width: 1024px) 280px, 52vw"
          className="h-auto w-full rounded-[3px] shadow-[0_46px_75px_-24px_rgba(0,0,0,0.9)]"
        />
      </div>

      <div className="absolute right-[2%] top-[1%] z-20 flex size-[4.6rem] rotate-[7deg] flex-col items-center justify-center rounded-full bg-coral text-center text-[0.64rem] font-semibold uppercase leading-[1.35] tracking-[0.12em] text-ink shadow-[0_18px_30px_-14px_rgba(0,0,0,0.55)] sm:size-24">
        <span className="font-serif text-[1.45rem] italic normal-case leading-none tracking-normal">
          3 PDFs
        </span>
        <span className="mt-1">one price</span>
      </div>
    </div>
  )
}
