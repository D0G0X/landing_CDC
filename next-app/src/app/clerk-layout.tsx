import { esES } from "@clerk/localizations"
import { ClerkProvider } from "@clerk/nextjs"

const clerkAppearance = {
  variables: {
    colorPrimary: "#1f2228",
    colorText: "#32363f",
    colorTextSecondary: "#76726b",
    colorBackground: "#faf8f5",
    colorInputBackground: "#f4f2ee",
    colorInputText: "#1f2228",
    borderRadius: "2px",
    fontFamily: '"Manrope", system-ui, sans-serif',
  },
  elements: {
    card: "shadow-none border border-[#32363f26] bg-[#faf8f5]",
    headerTitle: "font-semibold tracking-tight text-[#1f2228]",
    headerSubtitle: "text-[#76726b]",
    formButtonPrimary:
      "bg-[#1f2228] hover:bg-[#32363f] text-[#f4f2ee] text-xs font-semibold uppercase tracking-[0.14em] min-h-11 shadow-none",
    socialButtonsBlockButton:
      "border-[#32363f26] bg-[#f4f2ee] hover:bg-[#eae6de] text-[#1f2228] shadow-none",
    formFieldInput: "border-[#32363f2b] focus:border-[#a8895a] shadow-none",
    footerActionLink: "text-[#8f7449] hover:text-[#1f2228]",
  },
}

export default function ClerkLayout({ children }: { children: React.ReactNode }) {
  return <ClerkProvider localization={esES} appearance={clerkAppearance}>{children}</ClerkProvider>
}
