import "@/app/css/style.css";
import Signup from "@/components/Auth/Signup";
import React from "react";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "تسجيل حساب جديد",
};

const SignupPage = () => {
  return (
    <main>
      <Signup />
    </main>
  );
};

export default SignupPage;
