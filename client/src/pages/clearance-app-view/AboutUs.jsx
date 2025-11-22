import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Users, ShieldCheck, Rocket, Award } from "lucide-react";

export default function AboutUs() {
  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-24 px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-4">About Us</h1>
        <p className="text-lg md:text-xl max-w-2xl mx-auto">
          We simplify the clearance process by bringing transparency, efficiency,
          and automation to every department.
        </p>
      </section>

      {/* MISSION & VISION */}
      <section className="max-w-6xl mx-auto py-16 px-6 grid md:grid-cols-2 gap-10">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-6 w-6 text-blue-600" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              To streamline the clearance process for students and institutions
              by providing a seamless, digital, and user-friendly experience.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Rocket className="h-6 w-6 text-indigo-600" />
              Our Vision
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              To become the leading platform that empowers institutions to manage
              clearances effortlessly and students to track progress in real-time.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold">Why Choose Us?</h2>
          <p className="text-gray-600 mt-2">
            We deliver solutions that make clearance simple, fast, and transparent.
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-green-600" />
                Reliable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Secure and dependable platform you can trust.</p>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-blue-600" />
                User-Friendly
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Simple interface for both students and staff.</p>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-6 w-6 text-yellow-600" />
                Proven
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Built with best practices and tested for performance.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-20 px-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Experience Seamless Clearance?</h2>
        <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
          Join us in transforming clearance procedures with technology, efficiency, and transparency.
        </p>
        <a
          href="/clearance/home"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition"
        >
          Get Started
        </a>
      </section>
    </div>
  );
}
