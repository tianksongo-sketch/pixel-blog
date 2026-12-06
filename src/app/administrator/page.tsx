import type { Metadata } from "next";
import { TopAppBar } from "@/components/TopAppBar";
import { AdminApp } from "@/components/AdminApp";
import { BackupPanel } from "@/components/BackupPanel";
import { AdminPower } from "@/components/AdminPower";
import { AdminFix } from "@/components/AdminFix";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Studio Admin", robots: { index: false, follow: false, nocache: true } };

export default function AdminPage() {
  return (<>
    <AdminFix />
    <TopAppBar title="Studio" back />
    <AdminApp />
    <div className="container" style={{ paddingBottom: 140 }}><AdminPower /><BackupPanel /></div>
  </>);
}
