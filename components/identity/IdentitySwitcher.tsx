"use client";

import { memo } from "react";
import DeveloperMonogram from "./DeveloperMonogram";
import MinimalAvatar from "./MinimalAvatar";
import AITechGraphic from "./AITechGraphic";
import AbstractGeometry from "./AbstractGeometry";

/*
  PREMIUM DEVELOPER IDENTITY CONFIGURATION
  Change the active identity style here by modifying this single variable.
  Supported values: "monogram" | "avatar" | "ai" | "geometry"
*/
const ACTIVE_IDENTITY: "monogram" | "avatar" | "ai" | "geometry" = "monogram";

interface IdentitySwitcherProps {
  imageUrl?: string;
  name?: string;
}

const IdentitySwitcher = memo(function IdentitySwitcher({
  imageUrl,
  name,
}: IdentitySwitcherProps) {
  switch (ACTIVE_IDENTITY as string) {
    case "avatar":
      return <MinimalAvatar />;
    case "ai":
      return <AITechGraphic />;
    case "geometry":
      return <AbstractGeometry />;
    case "monogram":
    default:
      return <DeveloperMonogram imageUrl={imageUrl} name={name} />;
  }
});

export default IdentitySwitcher;
export { ACTIVE_IDENTITY };
