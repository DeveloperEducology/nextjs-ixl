import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title: string;
  description?: string;
  path?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ 
  title, 
  description = "SkillMaster is an adaptive learning platform helping students master Math, Language Arts, Science, and Social Studies.",
  path = ""
}) => {
  const baseUrl = "https://www.skillmaster.com"; // Replace with your domain
  const url = `${baseUrl}${path}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      
      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
    </Helmet>
  );
};