import { NextRequest, NextResponse } from 'next/server';
import { createMetaAdSet } from '@/services/metaAdSetService';
import { createMetaAd } from '@/services/metaAdService';

interface AdContent {
  name: string;
  title: string;
  body: string;
  imagePath: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { campaign_id } = body;

    if (!campaign_id) {
      return NextResponse.json(
        { success: false, error: 'Campaign ID is required' },
        { status: 400 }
      );
    }

    // Define all the ad content based on the images analyzed
    const adContents: AdContent[] = [
      // 2-People ads
      {
        name: "Beim Training lachen (2-People)",
        title: "Wann hast du zuletzt beim Training gelacht?",
        body: "Die Qualität von Personal Training. Die Energie einer kleinen Gruppe.",
        imagePath: "/ads/01-Stories/2-People/Beim-Training-lachen.jpg"
      },
      {
        name: "CrossFit Hyrox (2-People)",
        title: "CrossFit. Hyrox. Forvya.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/2-People/CrossFit-Hyrox.jpg"
      },
      {
        name: "Opening Special (2-People)",
        title: "Opening Special: Verdoppel deine Tickets.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/2-People/Opening-Special.jpg"
      },
      {
        name: "Einer zu viel (2-People)",
        title: "Einer zu viel?",
        body: "Bei uns niemals. Small Group Training bedeutet maximale Aufmerksamkeit für jeden.",
        imagePath: "/ads/01-Stories/2-People/Einer-zu-viel.jpg"
      },
      {
        name: "Energie Gruppe (2-People)",
        title: "Die Energie einer Gruppe.",
        body: "Die Qualität von Personal Training. Forvya Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/2-People/Energie-Gruppe.jpg"
      },
      {
        name: "Neu gedacht (2-People)",
        title: "Fitness neu gedacht.",
        body: "Personal Training Qualität. Gruppenenergie. Forvya in Moabit.",
        imagePath: "/ads/01-Stories/2-People/Neu-gedacht.jpg"
      },
      {
        name: "Qualität PT (2-People)",
        title: "Die Qualität von Personal Training.",
        body: "Die Energie einer kleinen Gruppe. Forvya Small Group Coaching.",
        imagePath: "/ads/01-Stories/2-People/Qualitaet-PT.jpg"
      },
      {
        name: "Richtiger Moment (2-People)",
        title: "Der richtige Moment ist jetzt.",
        body: "Starte dein Training bei Forvya. Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/2-People/Richtiger-Moment.jpg"
      },
      {
        name: "Small Group (2-People)",
        title: "Small Group. Große Resultate.",
        body: "Maximale Aufmerksamkeit. Optimale Motivation. Forvya in Moabit.",
        imagePath: "/ads/01-Stories/2-People/Small-Group.jpg"
      },
      {
        name: "Stärker werden (2-People)",
        title: "Stärker werden. Zusammen.",
        body: "Small Group Training mit Personal Training Qualität bei Forvya.",
        imagePath: "/ads/01-Stories/2-People/Staerker-werden.jpg"
      },
      // 3-People ads
      {
        name: "Beim Training lachen (3-People)",
        title: "Wann hast du zuletzt beim Training gelacht?",
        body: "Die Qualität von Personal Training. Die Energie einer kleinen Gruppe.",
        imagePath: "/ads/01-Stories/3-People/Beim-Training-lachen.jpg"
      },
      {
        name: "CrossFit Hyrox (3-People)",
        title: "CrossFit. Hyrox. Forvya.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/3-People/CrossFit-Hyrox.jpg"
      },
      {
        name: "Opening Special (3-People)",
        title: "Opening Special: Verdoppel deine Tickets.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/3-People/Opening-Special.jpg"
      },
      {
        name: "Einer zu viel (3-People)",
        title: "Einer zu viel?",
        body: "Bei uns niemals. Small Group Training bedeutet maximale Aufmerksamkeit für jeden.",
        imagePath: "/ads/01-Stories/3-People/Einer-zu-viel.jpg"
      },
      {
        name: "Energie Gruppe (3-People)",
        title: "Die Energie einer Gruppe.",
        body: "Die Qualität von Personal Training. Forvya Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/3-People/Energie-Gruppe.jpg"
      },
      {
        name: "Neu gedacht (3-People)",
        title: "Fitness neu gedacht.",
        body: "Personal Training Qualität. Gruppenenergie. Forvya in Moabit.",
        imagePath: "/ads/01-Stories/3-People/Neu-gedacht.jpg"
      },
      {
        name: "Qualität PT (3-People)",
        title: "Die Qualität von Personal Training.",
        body: "Die Energie einer kleinen Gruppe. Forvya Small Group Coaching.",
        imagePath: "/ads/01-Stories/3-People/Qualitaet-PT.jpg"
      },
      {
        name: "Richtiger Moment (3-People)",
        title: "Der richtige Moment ist jetzt.",
        body: "Starte dein Training bei Forvya. Small Group Coaching in Moabit.",
        imagePath: "/ads/01-Stories/3-People/Richtiger-Moment.jpg"
      },
      {
        name: "Small Group (3-People)",
        title: "Small Group. Große Resultate.",
        body: "Maximale Aufmerksamkeit. Optimale Motivation. Forvya in Moabit.",
        imagePath: "/ads/01-Stories/3-People/Small-Group.jpg"
      },
      {
        name: "Stärker werden (3-People)",
        title: "Stärker werden. Zusammen.",
        body: "Small Group Training mit Personal Training Qualität bei Forvya.",
        imagePath: "/ads/01-Stories/3-People/Staerker-werden.jpg"
      }
    ];

    // First, create the ad set with Berlin targeting
    console.log('Creating ad set with Berlin targeting...');
    const adSetData = {
      campaign_id,
      name: "Forvya People Ads - Berlin",
      targeting: {
        geo_locations: {
          cities: [
            {
              key: "2950159",
              name: "Berlin",
              country_code: "DE"
            }
          ]
        }
      },
      daily_budget: 20,
      bid_strategy: "LOWEST_COST_WITHOUT_CAP",
      optimization_goal: "LEAD_GENERATION",
      status: "PAUSED"
    };

    const adSet = await createMetaAdSet(adSetData);
    console.log('Ad set created:', adSet.id);

    // Create all ads in the ad set
    const createdAds = [];
    const errors = [];

    for (const adContent of adContents) {
      try {
        console.log(`Creating ad: ${adContent.name}...`);
        
        const adData = {
          adset_id: adSet.id,
          name: adContent.name,
          creative: {
            title: adContent.title,
            body: adContent.body,
            call_to_action_type: "LEARN_MORE",
            link_url: "https://forvya.com"
          },
          status: "PAUSED"
        };

        const ad = await createMetaAd(adData);
        createdAds.push({
          id: ad.id,
          name: ad.name,
          title: adContent.title,
          body: adContent.body
        });
        
        console.log(`Ad created: ${ad.id}`);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`Error creating ad ${adContent.name}:`, error);
        errors.push({
          ad_name: adContent.name,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        adset: {
          id: adSet.id,
          name: adSet.name,
          targeting: adSet.targeting
        },
        ads_created: createdAds.length,
        ads: createdAds,
        errors: errors.length > 0 ? errors : undefined
      }
    });

  } catch (error) {
    console.error('Error in create-people-ads:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to create people ads';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}