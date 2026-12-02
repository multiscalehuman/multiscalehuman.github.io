import { provideContentBlocks, withDefinitions } from '@atlasng/content-blocks';
import { DESIGN_SYSTEM_DEFINITIONS } from '@atlasng/content-blocks/definitions/design-system';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PORTAL_DEFINITIONS } from '../../content-blocks/definitions';
import { DatasetMetadata } from './dataset-metadata';
import { MetadataPage } from './metadata-page';

const METADATA: DatasetMetadata = {
  organ: 'Lung',
  space: '1 mm',
  time: '~20–30 years',
  description: 'Test description.',
  sections: [
    {
      title: 'First Section',
      anchor: 'first',
      content: [
        {
          component: 'ContentParagraph',
          content: [
            'See the ',
            { component: 'TextLink', config: { href: 'https://example.com/gallery' }, content: 'Gallery' },
            ' in ',
            { component: 'Cite', content: 'Nature' },
            '.',
          ],
        },
        {
          component: 'CellDistanceExplorer',
          config: { nodes: 'assets/lung-cde.csv', nodeTargetSelector: 'Endothelial cells' },
        },
        { component: 'Image', config: { src: 'assets/lung.png', alt: 'Lung in VR', maxWidth: 640 } },
      ],
    },
    {
      title: 'Contacts',
      anchor: 'contacts',
      content: [
        {
          component: 'List',
          content: [
            {
              component: 'ListItem',
              content: [
                'Jane Doe, ',
                { component: 'TextLink', config: { href: 'mailto:jane@example.com' }, content: 'jane@example.com' },
              ],
            },
          ],
        },
      ],
    },
  ],
  lastUpdated: '2026-09-22',
};

const INPUTS = { metadata: METADATA };

const PROVIDERS = [
  provideContentBlocks({}, withDefinitions(DESIGN_SYSTEM_DEFINITIONS), withDefinitions(PORTAL_DEFINITIONS)),
];

describe('MetadataPage', () => {
  function setup(): ReturnType<typeof render<MetadataPage>> {
    return render(MetadataPage, { inputs: INPUTS, providers: PROVIDERS });
  }

  it('renders the title and description from the input', async () => {
    await setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Lung, 1 mm, ~20–30 years' })).toBeInTheDocument();
    expect(screen.getByText('Test description.')).toBeInTheDocument();
  });

  it("shows the organ's icon", async () => {
    await setup();

    expect(screen.getByText('lungs')).toBeInTheDocument();
  });

  it('shows the all-organs icon for organs without one', async () => {
    await render(MetadataPage, { inputs: { metadata: { ...METADATA, organ: 'Unknown' } }, providers: PROVIDERS });

    expect(screen.getByText('all-organs')).toBeInTheDocument();
  });

  it('sets the browser title to the dataset title', async () => {
    await setup();

    expect(document.title).toBe('Lung, 1 mm, ~20–30 years | Multiscale Human Data Showcase');
  });

  it('ends the breadcrumbs with the organ and scale', async () => {
    await setup();

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumbs).getAllByRole('listitem').at(-1)).toHaveTextContent('Lung, 1 mm Scale');
  });

  it('links the CIFAR program breadcrumb to its program page', async () => {
    await setup();

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumbs).getByRole('link', { name: 'CIFAR MacMillan Multiscale Human' })).toHaveAttribute(
      'href',
      'https://cifar.ca/research-programs/cifar-macmillan-multiscale-human/',
    );
  });

  it('renders a heading and table of contents entry for each section', async () => {
    await setup();

    const toc = screen.getByRole('navigation', { name: 'On this page' });
    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings.map((heading) => heading.textContent.trim())).toEqual(['First Section', 'Contacts']);
    for (const heading of headings) {
      expect(within(toc).getByText(heading.textContent.trim())).toBeInTheDocument();
    }
  });

  it('highlights the table of contents entry that was clicked', async () => {
    await setup();

    const toc = screen.getByRole('navigation', { name: 'On this page' });
    const entry = within(toc).getByRole('link', { name: 'Contacts' });
    await userEvent.click(entry);

    expect(entry).toHaveAttribute('aria-current');
    expect(within(toc).getByRole('link', { name: 'First Section' })).not.toHaveAttribute('aria-current');
  });

  it('renders paragraphs with links and citations from content blocks', async () => {
    await setup();

    const link = await screen.findByRole('link', { name: 'Gallery' });
    expect(link).toHaveAttribute('href', 'https://example.com/gallery');
    expect(screen.getByText('Nature').tagName).toBe('CITE');
    expect(link.closest('p')).toHaveTextContent('See the Gallery in Nature.');
  });

  it('renders lists from content blocks', async () => {
    await setup();

    const link = await screen.findByRole('link', { name: 'jane@example.com' });
    expect(link).toHaveAttribute('href', 'mailto:jane@example.com');
    const list = screen.getByText('Jane Doe,', { exact: false }).closest('ul');
    expect(within(list as HTMLElement).getByRole('listitem')).toHaveTextContent('Jane Doe, jane@example.com');
  });

  it('renders the cell distance explorer from content blocks', async () => {
    await setup();

    expect(await screen.findByText('Loading...')).toBeInTheDocument();
  });

  it('renders images from content blocks with their source, alt text, and width cap', async () => {
    await setup();

    const image = await screen.findByRole('img', { name: 'Lung in VR' });
    expect(image).toHaveAttribute('src', 'assets/lung.png');
    expect(image).toHaveStyle({ maxWidth: '640px' });
  });

  it('renders the last updated date', async () => {
    await setup();

    expect(screen.getByText('Last updated on September 22, 2026')).toBeInTheDocument();
  });
});
