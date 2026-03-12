import { NextRequest, NextResponse } from 'next/server';

interface AdContent {
  name: string;
  title: string;
  body: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { adset_id } = body;

    if (!adset_id) {
      return NextResponse.json(
        { success: false, error: 'Ad set ID is required' },
        { status: 400 }
      );
    }

    if (!process.env.META_ACCESS_TOKEN || !process.env.META_PAGE_ID) {
      return NextResponse.json(
        { success: false, error: 'META credentials missing' },
        { status: 500 }
      );
    }

    // Define all the ad content based on the images analyzed
    const adContents: AdContent[] = [
      // 2-People ads
      {
        name: "Beim Training lachen (2-People)",
        title: "Wann hast du zuletzt beim Training gelacht?",
        body: "Die Qualität von Personal Training. Die Energie einer kleinen Gruppe."
      },
      {
        name: "CrossFit Hyrox (2-People)",
        title: "CrossFit. Hyrox. Forvya.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit."
      },
      {
        name: "Opening Special (2-People)",
        title: "Opening Special: Verdoppel deine Tickets.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit."
      },
      {
        name: "Einer zu viel (2-People)",
        title: "Einer zu viel?",
        body: "Bei uns niemals. Small Group Training bedeutet maximale Aufmerksamkeit für jeden."
      },
      {
        name: "Energie Gruppe (2-People)",
        title: "Die Energie einer Gruppe.",
        body: "Die Qualität von Personal Training. Forvya Small Group Coaching in Moabit."
      },
      {
        name: "Neu gedacht (2-People)",
        title: "Fitness neu gedacht.",
        body: "Personal Training Qualität. Gruppenenergie. Forvya in Moabit."
      },
      {
        name: "Qualität PT (2-People)",
        title: "Die Qualität von Personal Training.",
        body: "Die Energie einer kleinen Gruppe. Forvya Small Group Coaching."
      },
      {
        name: "Richtiger Moment (2-People)",
        title: "Der richtige Moment ist jetzt.",
        body: "Starte dein Training bei Forvya. Small Group Coaching in Moabit."
      },
      {
        name: "Small Group (2-People)",
        title: "Small Group. Große Resultate.",
        body: "Maximale Aufmerksamkeit. Optimale Motivation. Forvya in Moabit."
      },
      {
        name: "Stärker werden (2-People)",
        title: "Stärker werden. Zusammen.",
        body: "Small Group Training mit Personal Training Qualität bei Forvya."
      },
      // 3-People ads
      {
        name: "Beim Training lachen (3-People)",
        title: "Wann hast du zuletzt beim Training gelacht?",
        body: "Die Qualität von Personal Training. Die Energie einer kleinen Gruppe."
      },
      {
        name: "CrossFit Hyrox (3-People)",
        title: "CrossFit. Hyrox. Forvya.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit."
      },
      {
        name: "Opening Special (3-People)",
        title: "Opening Special: Verdoppel deine Tickets.",
        body: "Sechs Personen. Zwei Coaches. Small Group Coaching in Moabit."
      },
      {
        name: "Einer zu viel (3-People)",
        title: "Einer zu viel?",
        body: "Bei uns niemals. Small Group Training bedeutet maximale Aufmerksamkeit für jeden."
      },
      {
        name: "Energie Gruppe (3-People)",
        title: "Die Energie einer Gruppe.",
        body: "Die Qualität von Personal Training. Forvya Small Group Coaching in Moabit."
      },
      {
        name: "Neu gedacht (3-People)",
        title: "Fitness neu gedacht.",
        body: "Personal Training Qualität. Gruppenenergie. Forvya in Moabit."
      },
      {
        name: "Qualität PT (3-People)",
        title: "Die Qualität von Personal Training.",
        body: "Die Energie einer kleinen Gruppe. Forvya Small Group Coaching."
      },
      {
        name: "Richtiger Moment (3-People)",
        title: "Der richtige Moment ist jetzt.",
        body: "Starte dein Training bei Forvya. Small Group Coaching in Moabit."
      },
      {
        name: "Small Group (3-People)",
        title: "Small Group. Große Resultate.",
        body: "Maximale Aufmerksamkeit. Optimale Motivation. Forvya in Moabit."
      },
      {
        name: "Stärker werden (3-People)",
        title: "Stärker werden. Zusammen.",
        body: "Small Group Training mit Personal Training Qualität bei Forvya."
      }
    ];

    const url = `https://graph.facebook.com/v21.0/act_2836526433223716/ads`;

    // Create all ads in the ad set
    const createdAds = [];
    const errors = [];

    for (const adContent of adContents) {
      try {
        console.log(`Creating ad: ${adContent.name}...`);
        
        const requestBody = {
          name: adContent.name,
          adset_id: adset_id,
          status: "PAUSED",
          creative: {
            name: `${adContent.name} - Creative`,
            object_story_spec: {
              page_id: process.env.META_PAGE_ID,
              link_data: {
                message: adContent.body,
                name: adContent.title,
                link: "https://forvya.com",
                call_to_action: {
                  type: "LEARN_MORE"
                }
              }
            }
          },
          access_token: process.env.META_ACCESS_TOKEN
        };

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        const responseData = await response.json();

        if (!response.ok) {
          console.error(`Error creating ad ${adContent.name}:`, responseData);
          errors.push({
            ad_name: adContent.name,
            error: responseData.error?.message || 'Unknown error'
          });
        } else {
          createdAds.push({
            id: responseData.id,
            name: adContent.name,
            title: adContent.title,
            body: adContent.body
          });
          console.log(`Ad created: ${responseData.id}`);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
        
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
        adset_id: adset_id,
        ads_created: createdAds.length,
        ads: createdAds,
        errors: errors.length > 0 ? errors : undefined
      }
    });

  } catch (error) {
    console.error('Error in create-people-ads-simple:', error);
    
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