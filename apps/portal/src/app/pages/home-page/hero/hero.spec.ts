import { render, screen, within } from '@testing-library/angular';
import { Hero } from './hero';

describe('Hero', () => {
  it('renders the portal title as the only h1', async () => {
    await render(Hero);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: 'CIFAR MacMillan Multiscale Human Data Showcase' }),
    ).toBeInTheDocument();
  });

  it('renders the tagline', async () => {
    await render(Hero);

    expect(screen.getByText('Explore data across space, time, and organs.')).toBeInTheDocument();
  });

  it('renders the breadcrumbs to cifar.ca with Data Showcase as plain text', async () => {
    await render(Hero);
    const nav = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));

    expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('href', 'https://cifar.ca/');
    expect(nav.getByRole('link', { name: 'Research Programs' })).toHaveAttribute(
      'href',
      'https://cifar.ca/research-programs/',
    );
    expect(nav.getByRole('link', { name: 'CIFAR MacMillan Multiscale Human' })).toHaveAttribute(
      'href',
      'https://cifar.ca/research-programs/cifar-macmillan-multiscale-human/',
    );
    expect(nav.getByText('Data Showcase')).toBeInTheDocument();
    expect(nav.queryByRole('link', { name: 'Data Showcase' })).not.toBeInTheDocument();
  });

  it('renders the red CIFAR logo', async () => {
    await render(Hero);

    expect(screen.getByRole('img', { name: 'CIFAR' })).toHaveAttribute('src', 'assets/logos/cifar-red.svg');
  });

  it('renders the illustration as a decorative image', async () => {
    await render(Hero);
    const illustration = screen.getByRole('presentation');

    expect(illustration).toHaveAttribute('alt', '');
    expect(illustration.getAttribute('src')).toMatch(/hero-2000\.webp$/);
    expect(illustration).toHaveAttribute('sizes', 'max(100vw, 2050px)');
    expect(illustration.getAttribute('srcset')).toContain('assets/images/hero-640.webp 640w');
    expect(illustration.getAttribute('srcset')).toContain('assets/images/hero-2000.webp 2000w');
  });
});
