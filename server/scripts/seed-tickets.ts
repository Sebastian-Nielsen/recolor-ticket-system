
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

const imageSets = [
  ['ticket_1_img_1.jpg', 'ticket_1_img_2.jpg', 'ticket_1_img_3.jpg', 'ticket_1_img_4.jpg'],
  ['ticket_2_img_1.jpg', 'ticket_2_img_2.jpg', 'ticket_2_img_3.jpg', 'ticket_2_img_4.jpg'],
  ['ticket_3_img_1.jpg', 'ticket_3_img_2.jpg', 'ticket_3_img_3.jpg', 'ticket_3_img_4.jpg'],
  ['ticket_4_img_1.jpg', 'ticket_4_img_2.jpg', 'ticket_4_img_3.jpg', 'ticket_4_img_4.jpg'],
];

const partners = ['p1', 'p2', 'p3'];
const users = ['u1', 'u2', 'u3'];
const statuses = ['Pending', 'Sent', 'In Progress', 'Completed', 'Rejected', 'Approved'];
const priorities = ['Low', 'Medium', 'High'];
const styles = ['Casual Wear', 'Streetwear', 'Formal', 'Activewear', 'Summer Collection', 'Winter Essentials'];
const colors = ['Granita', 'Fuchsia Fedora', 'Night Sky', 'Hedge Green', 'Navy Blazer', 'Dusty Rose', 'Solar Yellow', 'Deep Teal'];
const patterns = ['Block Libre', 'White Dots', 'Stripes', 'Floral Mix', 'Geometric Grid', null];

async function seed() {
  console.log('Fetching current ticket count...');
  const { count } = await supabase.from('tickets').select('*', { count: 'exact', head: true });
  const currentCount = count || 0;
  const targetCount = 60;
  const toCreate = targetCount - currentCount;

  if (toCreate <= 0) {
    console.log(`Already have ${currentCount} tickets. No more needed.`);
    return;
  }

  console.log(`Creating ${toCreate} new tickets...`);

  const extraColors = ['Emerald Green', 'Burnt Orange', 'Sky Blue', 'Crimson Red', 'Lavender', 'Mustard', 'Charcoal', 'Sandstone'];
  const allColors = [...colors, ...extraColors];

  for (let i = 0; i < toCreate; i++) {
    const { data: idResult, error: idError } = await supabase.rpc('get_next_ticket_id');
    if (idError) {
      console.error('Error getting next ticket ID:', idError);
      continue;
    }

    const setIdx = i % imageSets.length;
    const partnerId = partners[i % partners.length];
    const createdBy = users[i % users.length];
    const status = statuses[i % statuses.length];
    const priority = priorities[i % priorities.length];
    const style = styles[i % styles.length];
    const pantoneColors = [allColors[i % allColors.length], allColors[(i + 2) % allColors.length]];
    const aopPattern = patterns[i % patterns.length];
    
    const partnerStatus = status === 'Pending' ? null : 
                         status === 'Sent' ? 'received' :
                         status === 'In Progress' ? 'in_progress' :
                         status === 'Completed' ? 'delivered' :
                         status === 'Rejected' ? 'rejected' : 'delivered';

    const ticket = {
      id: idResult,
      photo_id: `PHOTO-2026-${String(currentCount + i + 1).padStart(3, '0')}`,
      title: `${pantoneColors.join(' & ')} ${aopPattern || 'Solid'} ${style}`,
      description: `Recolour images to Pantone ${pantoneColors.join(' and ')} with ${aopPattern || 'no'} pattern. Please maintain original texture and clipping paths.`,
      style,
      priority,
      status,
      partner_id: partnerId,
      partner_status: partnerStatus,
      created_by: createdBy,
      created_at: new Date(Date.now() - Math.random() * 1000000000).toISOString(),
      updated_at: new Date().toISOString(),
      images: imageSets[setIdx],
      pantone_colors: pantoneColors,
      aop_pattern: aopPattern,
      notes: `Generated seed ticket #${currentCount + i + 1}`,
    };

    const { error } = await supabase.from('tickets').insert(ticket);
    if (error) {
      console.error(`Error inserting ticket ${idResult}:`, error);
    } else {
      console.log(`Inserted ticket ${idResult}`);
    }
  }

  console.log('Seeding complete.');
}

seed().catch(console.error);
