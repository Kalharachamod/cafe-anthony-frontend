# Website photos

The website's photos are in `public/images/`, in one folder per page.

| Folder | Page |
| --- | --- |
| `home/` | Home |
| `about-us/` | About Us |
| `our-journey/` | Our Journey |
| `menu/` | Menu (menus page, take-away and dine-in menus) |
| `event-catering/` | Event Catering (and the quote form) |
| `contact-us/` | Contact Us |
| `garnish/`, `logo/` | Used on every page (leaf and spice decorations, the logo) |

## How the files are named

A file name is `page_Section_imgN`. For example, `home_MenuChoice_img2` is the 2nd photo in the "Two Ways to Enjoy" section of the Home page.

- **N is the photo's position in that section.** For example, `eventCatering_Slideshow_img3` is the 3rd slide.
- **Some numbers are missing.** When a photo is used on more than one page, there is only one file, kept in the folder of the page it mainly belongs to. If slide 1 shows the Menu page's photo, the catering folder has no `_img1`.

Each photo comes in several sizes, and the website picks the right one for the screen:

| File | Width | Used on |
| --- | --- | --- |
| `name-sm.webp` | 640 px | phones |
| `name.webp` | 1400 px | most screens |
| `name-2k.webp` | 2560 px | large and high-density screens |
| `name-4k.webp` | 3840 px | 4K screens |

Six photos only have the first two sizes: `home_SocialShare_img1`, `aboutUs_OurStory_img1`, `aboutUs_Team_img1` to `img3` and `contactUs_ContactInfo_img1`. They are listed in `SD_ONLY` in `src/components/Dish.tsx`. If you add a photo with only two sizes, add it to that list, or large screens will show a broken image.

## Where each photo appears

### Home (`home/`)
| File | Shows | Where |
| --- | --- | --- |
| `home_Hero_img1` | Steak and fries in a skillet (a mirrored copy of `menu_WeeklySpecials_img2`) | Top banner: shows while the video loads, and stays if the video fails or the connection is slow |
| `home_MenuChoice_img1` | Burger and fries in a take-away box | Home "Two Ways to Enjoy": Take-away card; Menu page: Take-away card |
| `home_MenuChoice_img2` | Plated meal at a table | Home "Two Ways to Enjoy": Dine-in card; Menu page: Dine-in card |
| `home_JourneyBanner_img1` | Sharing plates | Home "Our Journey" banner; Event Catering slideshow, slide 2; Page not found |
| `home_SocialShare_img1` | Steak frites | Preview picture when the site is shared on social media or in messages |

Other photos on Home:
- **Featured dishes** use the menu dish photos (`menu_Dishes_…`). Which dishes appear is set in the admin with the "Featured" tick.
- **The catering band** uses `eventCatering_Hero_img1`.

### About Us (`about-us/`)
| File | Shows | Where |
| --- | --- | --- |
| `aboutUs_Hero_img1` | Dining room | Top banner |
| `aboutUs_OurStory_img1` | Chef plating a dish | "Our Story" |
| `aboutUs_Team_img1` to `img3` | Kitchen team at work | "The Team" (three photos) |
| `aboutUs_Gallery_img3` | Chef plating under warm lights | Gallery, photo 3 |
| `aboutUs_Gallery_img5` | Two lattes | Gallery, photo 5 |

The other gallery photos:

| Photo | File |
| --- | --- |
| 1 | `menu_DineInHero_img1` |
| 2 | `ourJourney_Milestones_img3` |
| 4 | `contactUs_Hero_img1` |
| 6 | `eventCatering_Hero_img1` |

### Our Journey (`our-journey/`)
| File | Shows | Where |
| --- | --- | --- |
| `ourJourney_Milestones_img1` | Opening day photo | Top banner; milestone 1 |
| `ourJourney_Milestones_img2` | Weekly specials photo | Milestone 2 |
| `ourJourney_Milestones_img3` | Cook arranging plated dishes | Milestone 3; About Us gallery; Request a quote and Quote sent, top banner |
| `ourJourney_Milestones_img4` | Food truck photo | Milestone 4 |
| `ourJourney_TenYears_img1` | Pizza | Inside the big "10" on the orange banner |

The other milestone photos:

| Milestone | File |
| --- | --- |
| 5 | `eventCatering_Hero_img1` |
| 6 | `menu_Dishes_img21` |

### Menu (`menu/`)
| File | Shows | Where |
| --- | --- | --- |
| `menu_Hero_img1` | Mixed grill platter | Menus page, top banner; Event Catering slideshow, slide 1; Event Catering closing band |
| `menu_DineInHero_img1` | Guests at a long dining table | Dine-in menu, top banner; About Us gallery |
| `menu_DineInSections_img1` | Fresh salad | Dine-in menu, "To Start" section |
| `menu_WeeklySpecials_img2` | Steak with fries | Dine-in menu, weekly special 2 (Grilled Sirloin) |
| `menu_Dishes_img1` to `img23` | One photo per dish | The dish's photo on both menus, in Featured dishes and in the dish pop-up |

The dish photos, in menu order:

| No. | Dish | No. | Dish | No. | Dish |
| --- | --- | --- | --- | --- | --- |
| 1 | Bruschetta | 9 | Scotch fillet | 17 | Chicken burger |
| 2 | Caesar salad | 10 | Pork chop | 18 | Veggie burger |
| 3 | Wedges | 11 | Carbonara | 19 | Double cheeseburger |
| 4 | Wings | 12 | Margherita pizza | 20 | Fried chicken |
| 5 | Meatballs | 13 | Pepperoni pizza | 21 | Tiramisu |
| 6 | Steak frites | 14 | Prawn spaghetti | 22 | Cheesecake |
| 7 | Grilled chicken | 15 | Penne | 23 | Chocolate cake |
| 8 | Glazed salmon | 16 | Classic burger | | |

Some dish photos are used in more places:

| Photo | Also used for |
| --- | --- |
| `menu_Dishes_img6` | Take-away menu, top banner; dine-in "From the Grill" section |
| `menu_Dishes_img11` | Dine-in "Pasta & Pizza" section |
| `menu_Dishes_img16` | Dine-in "Burgers" section |
| `menu_Dishes_img21` | Dine-in "To Finish" section; Our Journey milestone 6 |
| `menu_Dishes_img14` | Weekly special 1 |
| `menu_Dishes_img12` | Weekly special 3 |

### Event Catering (`event-catering/`)
| File | Shows | Where |
| --- | --- | --- |
| `eventCatering_Hero_img1` | Buffet in silver trays | Top banner; Home catering band; Contact and Request a quote "Planning an Event?" band; About Us gallery; Our Journey milestone 5 |
| `eventCatering_Slideshow_img3` | Sliders | Slideshow, slide 3 |
| `eventCatering_Slideshow_img4` | Seafood platter | Slideshow, slide 4 |
| `eventCatering_Slideshow_img5` | Dessert jars | Slideshow, slide 5 |

The other slides:

| Slide | File |
| --- | --- |
| 1 | `menu_Hero_img1` |
| 2 | `home_JourneyBanner_img1` |

The closing band uses `menu_Hero_img1`.

### Contact Us (`contact-us/`)
| File | Shows | Where |
| --- | --- | --- |
| `contactUs_Hero_img1` | Cafe terrace | Top banner; About Us gallery |
| `contactUs_ContactInfo_img1` | Dining room with wooden tables | Next to the address and opening hours |

## Changing a photo

**Photos on the menus, Our Journey, the catering slideshow and the page banners** are chosen in the admin (http://localhost:8081/admin). Upload the new photo there; you don't need to touch these files.

**Other photos** are set in the code. To change one, replace all of its size files with new ones of the same name.

Most photos are stock photos standing in for the cafe's own. Where each one came from is listed in `src/data/credits.ts` (not shown on the site).
