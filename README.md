# Nastaran Poursharif - Portfolio Website

A professional, international-standard portfolio website built with Next.js 14+, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Modern Tech Stack**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Responsive Design**: Mobile-first approach with smooth breakpoints
- **Dark Theme**: Professional dark color scheme with blue accents
- **SEO Optimized**: Meta tags, OpenGraph, and Twitter cards
- **Accessible**: WCAG 2.1 AA compliant with semantic HTML
- **Performant**: Optimized for Lighthouse scores 90+
- **Smooth Animations**: Subtle transitions and hover effects

## 📋 Sections

1. **Hero** - Eye-catching introduction with social links
2. **About** - Professional summary and quick facts
3. **Experience** - Work history with detailed projects
4. **Projects** - Featured and standard projects showcase
5. **Skills** - Categorized technical skills and languages
6. **Contact** - Contact information and form
7. **Footer** - Social links and copyright

## 🛠 Technology Stack

- **Framework**: Next.js 16.5.1
- **Language**: TypeScript 5+
- **Styling**: Tailwind CSS 4.3.3
- **UI**: React 19.3.1
- **Font**: Inter (Google Fonts)

## 📦 Installation

1. Clone the repository:
```bash
git clone https://github.com/nstrn-prsh/portfolio.git
cd portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗 Build

```bash
npm run build
npm start
```

## 📁 Project Structure

```
portfolio/
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with metadata
│   │   ├── page.tsx          # Home page
│   │   └── globals.css       # Global styles
│   ├── components/
│   │   ├── Header.tsx        # Navigation header
│   │   ├── Hero.tsx          # Hero section
│   │   ├── About.tsx         # About section
│   │   ├── Experience.tsx    # Experience section
│   │   ├── Projects.tsx      # Projects section
│   │   ├── Skills.tsx        # Skills section
│   │   ├── Contact.tsx       # Contact section
│   │   └── Footer.tsx        # Footer
│   └── data/
│       └── portfolio.ts      # Portfolio data and content
├── public/                    # Static assets
└── package.json
```

## 🎨 Design System

### Colors

- **Primary**: `#0f172a` (Slate 900)
- **Secondary**: `#1e293b` (Slate 800)
- **Accent**: `#3b82f6` (Blue 500)
- **Background**: `#020617` (Slate 950)

### Typography

- **Font Family**: Inter (system fonts as fallback)
- **Headings**: Bold weights (600-700)
- **Body**: Regular weight (400)

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in Vercel
3. Deploy automatically

The site will be available at `https://your-domain.vercel.app`

### Other Platforms

The project can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- DigitalOcean App Platform
- Railway

## 🔧 Configuration

### Environment Variables

No environment variables required for basic functionality.

For contact form integration, you can add:
```env
NEXT_PUBLIC_CONTACT_API_URL=your_api_endpoint
```

### Customization

1. **Update Personal Info**: Edit `src/data/portfolio.ts`
2. **Modify Colors**: Update Tailwind config in `tailwind.config.ts`
3. **Change Fonts**: Update font imports in `src/app/layout.tsx`

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## ♿ Accessibility

- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Focus states visible
- Color contrast ratios WCAG AA compliant
- Screen reader friendly

## 📊 Performance

- Optimized images
- Code splitting
- CSS minification
- Lazy loading
- Static generation for better performance

## 🌐 SEO

- Meta tags configured
- OpenGraph tags for social sharing
- Twitter card support
- Canonical URLs
- Sitemap ready (optional)

## 🤝 Contributing

This is a personal portfolio project. Feel free to fork it for your own use or submit issues for bugs.

## 📄 License

This project is open source and available under the MIT License.

## 📧 Contact

**Nastaran Poursharif**

- Email: nastaran.poursharif.98@gmail.com
- LinkedIn: [nastaran-poursharif](https://linkedin.com/in/nastaran-poursharif)
- GitHub: [@nstrn-prsh](https://github.com/nstrn-prsh)
- Location: Tehran, Iran

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- Vercel for seamless deployment

---

**Built with ❤️ using Next.js, TypeScript & Tailwind CSS**