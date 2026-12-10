import logo from "@/assets/images/360degreeinfo.webp";

export default function BrandLogo() {
  return (
    <img
      alt="360 Info"
      className="brand-logo"
      height={57}
      fetchPriority="high"
      src={logo}
      width={115}
    />
  );
}