import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function Contact() {
  const [status, setStatus] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");

    const formData = new FormData(event.target);
    formData.append("access_key", "YOUR_ACCESS_KEY_HERE"); // Replace with your key

    const object = Object.fromEntries(formData);
    const json = JSON.stringify(object);

    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: json,
    }).then((res) => res.json());

    if (res.success) {
      setStatus("success");
      event.target.reset();
    } else {
      setStatus("error");
    }
  };

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-6 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
        <p className="text-lg md:text-xl max-w-2xl mx-auto">
          Have questions or need support? We’d love to hear from you.
        </p>
      </section>

      {/* CONTACT INFO + FORM */}
      <section className="max-w-6xl mx-auto py-16 px-6 grid md:grid-cols-2 gap-12">
        {/* CONTACT INFO */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Get in Touch</h2>
          <p className="text-gray-600">
            Reach out to us and our team will respond as soon as possible.
          </p>

          <div className="flex items-center gap-3">
            <Mail className="text-blue-600" />
            <span>support@studentsclearance.com</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="text-blue-600" />
            <span>+254 114 436013</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="text-blue-600" />
            <span>78 Campus Road, Nairobi, Kenya</span>
          </div>
        </div>

        {/* CONTACT FORM */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Send us a message</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={onSubmit}>
              <Input name="name" placeholder="Your Name" required />
              <Input name="email" type="email" placeholder="Your Email" required />
              <Input name="subject" placeholder="Subject" required />
              <Textarea
                name="message"
                placeholder="Your Message"
                rows={5}
                required
              />
              <Button type="submit" className="w-full flex items-center gap-2">
                <Send className="h-4 w-4" />
                Send Message
              </Button>

              {/* FEEDBACK */}
              {status === "sending" && (
                <p className="text-blue-600 text-sm">Sending...</p>
              )}
              {status === "success" && (
                <p className="text-green-600 text-sm">
                  Message sent successfully!
                </p>
              )}
              {status === "error" && (
                <p className="text-red-600 text-sm">
                  Something went wrong. Please try again.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
