export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030205]">
      {/* Background gradient orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full" style={{background: "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)"}} />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full" style={{background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)"}} />
      {children}
    </div>
  );
}
