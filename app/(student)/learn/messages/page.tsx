"use client";

import * as React from "react";
import { MessagesView } from "@/components/messages/messages-view";

export default function StudentMessages() {
  return <React.Suspense><MessagesView perspective="student" /></React.Suspense>;
}
