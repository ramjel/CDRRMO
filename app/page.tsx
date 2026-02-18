import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, Calendar, Award } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Help Your Community
              <br />
              <span className="text-blue-200">Make a Difference</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Join the City Disaster Risk Reduction and Management Office
              <br />
              Volunteer Portal and be part of disaster response efforts
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                  Become a Volunteer
                </Button>
              </Link>
              <Link href="/donate">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-blue-700">
                  Donate Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900">
            How You Can Help
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Volunteer</CardTitle>
                <CardDescription>
                  Join disaster response operations and community activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/register">
                  <Button className="w-full">Get Started</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Heart className="h-12 w-12 text-red-600 mb-4" />
                <CardTitle>Donate</CardTitle>
                <CardDescription>
                  Support victims through cash donations or in-kind contributions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/donate">
                  <Button variant="outline" className="w-full">Donate Now</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Calendar className="h-12 w-12 text-green-600 mb-4" />
                <CardTitle>Join Events</CardTitle>
                <CardDescription>
                  Participate in rescue operations, relief distribution, and more
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/events">
                  <Button variant="outline" className="w-full">Browse Events</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Award className="h-12 w-12 text-yellow-600 mb-4" />
                <CardTitle>Get Certified</CardTitle>
                <CardDescription>
                  Attend seminars and earn certificates for specialized skills
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/register">
                  <Button variant="outline" className="w-full">Learn More</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 text-gray-900">
              About CDRRMO
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p className="text-lg leading-relaxed mb-4">
                The City Disaster Risk Reduction and Management Office (CDRRMO) is committed
                to building a resilient community through proactive disaster preparedness,
                response, and recovery efforts.
              </p>
              <p className="text-lg leading-relaxed mb-4">
                Our volunteer portal connects dedicated citizens with opportunities to serve
                during times of need. Whether you have specialized skills or simply want to help,
                there&apos;s a place for you in our mission to protect and serve our community.
              </p>
              <p className="text-lg leading-relaxed">
                Join us in making a difference. Together, we can build a safer, more prepared city.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join hundreds of volunteers helping our community
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                Register as Volunteer
              </Button>
            </Link>
            <Link href="/donate">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-blue-700">
                Make a Donation
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
