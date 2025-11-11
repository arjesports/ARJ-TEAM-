import React from 'react';
import { ArrowLeft, Server, Globe, Link2 } from 'lucide-react';

interface DomainSetupScreenProps {
  onBack: () => void;
}

const CodeBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <pre className="bg-[#1a1b38] p-3 rounded-md text-sm text-gray-300 overflow-x-auto">
        <code>{children}</code>
    </pre>
);

const DomainSetupScreen: React.FC<DomainSetupScreenProps> = ({ onBack }) => {
  return (
    <div className="text-white pb-10">
      <div className="flex items-center space-x-4 mb-6">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold">Connect Custom Domain</h1>
      </div>

      <div className="space-y-6">
        <div className="bg-[#2c2d55] p-5 rounded-xl space-y-3">
          <p className="text-gray-300">
            To use a domain like <strong className="text-white">shopease.website</strong>, you need to point your domain's DNS records to the server where this app is hosted.
          </p>
          <p className="text-sm text-yellow-400 bg-yellow-500/10 p-3 rounded-lg">
            <strong>Disclaimer:</strong> This is a technical process that happens outside of this app, in your domain registrar's control panel (e.g., GoDaddy, Namecheap). The steps below are a general guide.
          </p>
        </div>

        <div className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
          <div className="flex items-start space-x-4">
            <div className="bg-blue-500/20 p-3 rounded-full flex-shrink-0">
              <Server size={24} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Step 1: Deploy Your App & Get IP/CNAME</h2>
              <p className="text-gray-400 mt-1">
                First, this application code must be deployed to a hosting provider (like Vercel, Netlify, AWS, or a private server). Your hosting provider will give you either an IP Address or a CNAME value.
              </p>
              <p className="text-gray-400 mt-2"><strong>Example IP Address:</strong> `76.76.21.21`</p>
              <p className="text-gray-400"><strong>Example CNAME Value:</strong> `cname.vercel-dns.com`</p>
            </div>
          </div>
        </div>
        
        <div className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
          <div className="flex items-start space-x-4">
            <div className="bg-blue-500/20 p-3 rounded-full flex-shrink-0">
              <Globe size={24} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Step 2: Go to Your Domain Registrar</h2>
              <p className="text-gray-400 mt-1">
                Log in to the website where you purchased your domain (e.g., GoDaddy, Google Domains, Namecheap). Find the section for managing your domain's DNS settings.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
          <div className="flex items-start space-x-4">
            <div className="bg-blue-500/20 p-3 rounded-full flex-shrink-0">
              <Link2 size={24} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Step 3: Create DNS Records</h2>
              <p className="text-gray-400 mt-1">
                You will need to create or edit DNS records. Here are the two most common scenarios:
              </p>
              
              <div className="mt-4">
                <h3 className="font-semibold text-white">Option A: Using an IP Address (A Record)</h3>
                <p className="text-sm text-gray-400 mb-2">Use this if your hosting provider gave you an IP address.</p>
                <CodeBlock>
                    {`Type:  A\nName:  @\nValue: 76.76.21.21 (Your server's IP)\nTTL:   Default (usually 1 hour)`}
                </CodeBlock>
              </div>

              <div className="mt-4">
                <h3 className="font-semibold text-white">Option B: Using a Hostname (CNAME Record)</h3>
                <p className="text-sm text-gray-400 mb-2">Use this if your hosting provider gave you a URL (like from Vercel).</p>
                 <CodeBlock>
                    {`Type:  CNAME\nName:  www\nValue: cname.vercel-dns.com (from host)\nTTL:   Default (usually 1 hour)`}
                </CodeBlock>
                 <p className="text-sm text-gray-400 mt-2">You might also need to set up a redirect from the root domain (\`shopease.website\`) to \`www.shopease.website\`.</p>
              </div>
            </div>
          </div>
        </div>

         <div className="bg-[#2c2d55] p-5 rounded-xl space-y-3">
            <h2 className="text-lg font-bold">Step 4: Wait for Propagation</h2>
            <p className="text-gray-300">
                DNS changes are not instant. It can take anywhere from a few minutes to 48 hours for the changes to be visible across the entire internet. You can use a tool like a DNS checker to see the status.
            </p>
         </div>

      </div>
    </div>
  );
};

export default DomainSetupScreen;